import {format,guidance,type Inputs,type Plan} from '@/lib/assessment';
import {businessContact} from '@/lib/business';

export async function download(d:Inputs,r:Plan,ref:string){
 type Font={getCharacterSet:()=>number[];widthOfTextAtSize:(text:string,size:number)=>number};
 type Page={drawImage:(img:unknown,options:Record<string,number>)=>void;drawText:(s:string,opts:Record<string,unknown>)=>void};
 type Library={rgb:(r:number,g:number,b:number)=>unknown;PDFDocument:{create:()=>Promise<{
   addPage:(size:number[])=>Page;setTitle:(s:string)=>void;embedPng:(url:string)=>Promise<unknown>;
   registerFontkit:(kit:unknown)=>void;embedFont:(bytes:ArrayBuffer,options:{features:Record<string,boolean>})=>Promise<Font>;save:()=>Promise<Uint8Array<ArrayBuffer>>
 }>}};
 const api=window as Window & {PDFLib?:Library;fontkit?:unknown};
 function load(name:string){
  return new Promise<void>((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='/assessment/'+name+'.min.js';script.onload=()=>resolve();script.onerror=reject;document.head.append(script);
  });
 }
 const [bytes]=await Promise.all([fetch('/assessment/manrope.ttf').then(r=>r.arrayBuffer()),api.PDFLib||load('pdf-lib'),api.fontkit||load('fontkit')]);
 const {PDFDocument,rgb}=api.PDFLib!;
 const doc=await PDFDocument.create();
 doc.registerFontkit(api.fontkit);
 const font=await doc.embedFont(bytes,{features:{liga:false,calt:false}});
 const supported=new Set(font.getCharacterSet());
 const lines:Array<()=>void>=[];
 const page=doc.addPage([600,840]);
 const title='Preliminary Solar Assessment — Subject to Professional Site Survey.';
 doc.setTitle(title);
 const canvas=document.createElement('canvas');
 canvas.width=1500;canvas.height=2100;
 const c=canvas.getContext('2d')!;
 c.scale(2.5,2.5);
 await document.fonts.ready;
 function box(x:number,y:number,w:number,h:number,colour:string){c.fillStyle=colour;c.fillRect(x,y,w,h)}
 function text(s:string,x:number,y:number,size=12,color='#141915',width=510){
  if(Array.from(s).every(ch=>supported.has(ch.codePointAt(0)!))){
   const channels=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255);
   const fitted=Math.min(size,size*width/font.widthOfTextAtSize(s,size));
   lines.push(()=>page.drawText(s,{x,y:840-y,font,size:fitted,color:rgb(channels[0],channels[1],channels[2])}));
   return;
  }
  c.fillStyle=color;c.font=size+'px Manrope, sans-serif';c.fillText(s,x,y,width);
 }
 const gold='#f5d78e',ink='#101613';
 box(0,0,600,840,'#f5f5f0');box(0,0,600,187,ink);
 text('E X D E L L S     /     S O L A R',40,43,12,gold);
 text('Preliminary Solar Assessment',40,100,32,'#ffffff');
 text(title,40,135,12,gold);
 text(new Date().toLocaleDateString('en-IN')+'    /    '+d.property+'    /    '+[d.city,d.state].filter(Boolean).join(', '),40,165,11,'#ffffff');
 text('Report '+ref.replaceAll('-',''),308,43,9,gold,250);
 text('Recommended planning capacity',40,222);
 text(format(r.capacity)+' kW',40,262,32);
 text('Annual savings estimate',312,222);text('INR '+format(r.annual),312,262,28);
 const rows=[
 ['Monthly consumption / bill',format(r.consumption)+' kWh  /  INR '+format(r.cost)],
 ['Roof / usable area',d.length+' × '+d.width+' ft  /  '+format(r.usable)+' sq ft'],
 ['Required area / approximate panels',format(r.required)+' sq ft  /  '+r.panels+' target, '+r.placed+' in sketch'],
 ['Generation per month / year',format(r.generation)+' / '+format(r.generation*12)+' kWh'],
 ['Monthly savings / tariff','INR '+format(r.savings)+'  /  INR '+d.tariff+' per kWh'],
 ['Edge allowance / shade',d.clearance+' ft  /  '+d.shade]
 ];
 rows.forEach(([k,v],i)=>{box(40,285+i*35,520,.6,'#b9bcb3');text(k,40,308+i*35,11);text(v,306,308+i*35,11,ink,250)});
 text('Calculation basis',40,527,17);
 text('120 kWh/kW/month · 100 sq ft/kW · 20 kW ceiling · '+d.ratio+' kW per panel equivalent.',40,551,11);
 text('Assumes full offset at your tariff. Weather, shading, access, metering and use affect results.',40,571,11);
 text('Next steps',40,610,17);
 text(guidance(d.property),40,634,11);
 text(r.large?'Request engineering review for demand above 20 kW.':'Arrange a site survey with your latest bill and roof details.',40,655,11);
 text('Verify current residential scheme eligibility with your DISCOM and pmsuryaghar.gov.in.',40,676,11);
 text('Planning estimate only. No quotation, approval or savings guarantee.',40,704,11);
 box(0,732,600,108,ink);
 text(businessContact.address.name,40,761,15,gold);
 text(businessContact.support.map(x=>x.display).join('    /    ')+'    /    '+businessContact.emails[0].display,40,787,12,'#ffffff');
 text(businessContact.address.lines.join(', '),40,810,11,'#ffffff');
 const image=await doc.embedPng(canvas.toDataURL('image/png'));
 page.drawImage(image,{x:0,y:0,width:600,height:840});
 lines.forEach(draw=>draw());
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));
 a.download='EXDELLS-assessment.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
