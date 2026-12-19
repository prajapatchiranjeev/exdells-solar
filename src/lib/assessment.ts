import {estimate,propertyTypes} from './solar-plan';

export const defaults={property:'Residential',city:'',state:'Rajasthan',mode:'Bill',bill:'5000',units:'600',tariff:'7',area:'500',length:'25',width:'20',shade:'Little shade',clearance:'0',ratio:'5/9'};
export type Inputs=typeof defaults;
export function normalise(value:string){
 const key=value.trim().toLowerCase().replace(/[_-]/g,' ').replace(/ solar$/,'');
 return propertyTypes.find(p=>p.toLowerCase()===key) || 'Residential';
}
export function assess(d:Inputs){
 const {bill,units,area,tariff,length,width,clearance}=d;
 const valid=(s:string,min:number,max:number)=>s.trim()!==''&&Number.isFinite(+s)&&+s>=min&&+s<=max;
 if(!valid(tariff,1,100)||!valid(d.mode==='Bill'?bill:units,0,1e8)||!valid(area,0,1e7)||!valid(length,0,10000)||!valid(width,0,10000)||!valid(clearance,0,10))return null;
 const cost=d.mode==='Bill'?+bill:+units*+tariff;
 if(cost>1e8)return null;
 const usable=Math.min(+area,Math.max(0,+length-2*+clearance)*Math.max(0,+width-2*+clearance));
 const plan=estimate(cost,usable,+tariff);
 const [kw,n]=d.ratio.split('/').map(Number);
 const panels=Math.ceil(plan.capacity*n/kw-1e-9);
 const fit=Math.min(Math.floor(20*n/kw+1e-9),Math.floor(usable/100*n/kw+1e-9));
 const placed=Math.max(0,Math.min(panels,fit));
 return {...plan,usable,cost,panels:Math.max(0,panels),placed,installed:placed*kw/n,required:plan.capacity*100,coverage:usable?placed*kw/n*10000/usable:0,large:plan.consumption>2400};
}
export type Plan=NonNullable<ReturnType<typeof assess>>;
export const format=(v:number)=>v.toLocaleString('en-IN',{maximumFractionDigits:1});
export const guidance=(property:string)=>property==='Commercial'?'Review daytime demand, operating hours and sanctioned load with an engineer.':property==='Housing Society'?'Check common-area bills, meter ownership, shared roof access and RWA approvals.':'Check daytime use, roof shade and backup needs. Confirm PM Surya Ghar eligibility with your DISCOM and the official portal.';
export function handoff(d:Inputs,r:Plan,source:string){
 return '/contact?'+new URLSearchParams({customer:d.property.toLowerCase(),city:d.city,state:d.state,monthly_bill:String(+r.cost.toFixed(2)),units:String(+r.consumption.toFixed(2)),area:String(+r.usable.toFixed(2)),capacity:r.capacity.toFixed(1)+' kW',via:source,context:`Roof ${d.length} × ${d.width} ft, ${d.clearance} ft perimeter, ${d.shade}. Tariff INR ${d.tariff}/kWh. Indicative ${format(r.generation)} kWh/month, INR ${format(r.savings)}/month. Layout ${r.placed} panels (${d.ratio} kW each).${r.large?' Engineering review above 20 kW requested.':''}`});
}
