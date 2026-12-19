'use client';
import {useState} from 'react';
import {format,type Plan} from '@/lib/assessment';

const topics=[
 ['Home system','घर का सिस्टम','Ghar ka system'],
 ['Panel count','कितने पैनल','Kitne panels'],
 ['Savings','बचत','Kitni bachat'],
 ['Business','व्यवसाय','Business solar'],
 ['Subsidy','सब्सिडी','Subsidy kaise milegi'],
 ['Installation','स्थापना','Installation process'],
 ['Book a survey','सर्वे बुक करें','Survey book karein']
];
export default function Advisor({r,link}:{r:Plan;link:string}){
 const [lang,language]=useState(0),[topic,choose]=useState(0),[question,ask]=useState('');
 const kw=format(r.capacity),amount=format(r.savings);
 const answers=[
 ['Compare on-grid solar for daytime use. For backup, ask about a hybrid system and the loads you need to support.','दिन में उपयोग के लिए ऑन-ग्रिड सोलर देखें। बैकअप के लिए इंजीनियर से हाइब्रिड सिस्टम पर चर्चा करें।','Din ke use ke liye on-grid dekhein. Backup ke liye engineer se hybrid system discuss karein.'],
 [`Your ${kw} kW estimate suggests about ${r.panels} panels. The roof sketch fits ${r.placed} with the selected allowance.`,`${kw} kW के लिए करीब ${r.panels} पैनल। अनुमानित जगह में ${r.placed} पैनल आ सकते हैं।`,`${kw} kW ke liye lagbhag ${r.panels} panels. Sketch mein ${r.placed} fit hain.`],
 [`Your inputs suggest up to ₹${amount} a month. Metering and actual usage affect savings.`,`अनुमानित मासिक बचत ₹${amount} तक। वास्तविक बचत मीटर और खपत पर निर्भर है।`,`Lagbhag ₹${amount} tak mahine ki bachat. Actual use aur meter par depend karega.`],
 ['An engineer should check daytime loads, roof access and the electricity connection. Demand above 20 kW needs separate review.','इंजीनियर से दिन की खपत, छत और कनेक्शन जाँच करवाएँ। 20 kW से ऊपर अलग आकलन ज़रूरी है।','Engineer se daytime load, roof aur connection check karayein. 20 kW se upar alag review chahiye.'],
 ['Check current residential eligibility and application steps on the PM Surya Ghar portal and with your DISCOM.','आवासीय पात्रता और आवेदन की प्रक्रिया पीएम सूर्य घर पोर्टल और डिस्कॉम से जाँचें।','Residential eligibility aur process PM Surya Ghar portal aur DISCOM se confirm karein.'],
 ['Bill review, site survey, design and proposal, then installation, checks and handover.','बिल समीक्षा, साइट सर्वे, डिज़ाइन और प्रस्ताव, फिर स्थापना, जाँच और हैंडओवर।','Bill review, survey, design aur proposal ke baad installation, checks aur handover.'],
 ['Use the assessment link below. Share your city and contact details so the team can arrange a visit.','नीचे दिए लिंक पर शहर और संपर्क विवरण दें। टीम सर्वे के लिए संपर्क करेगी।','Neeche link par city aur contact details dein. Team survey arrange karne ke liye contact karegi.'],
 ['Please ask an EXDELLS engineer for a site-specific answer.','साइट से जुड़े निर्णय के लिए EXDELLS इंजीनियर से बात करें।','Site-specific sawaal ke liye EXDELLS engineer se baat karein.']
 ];
 const patterns=[/home|घर|ghar|hybrid|backup/i,/panel|पैनल/i,/sav|बचत|bachat/i,/business|commercial|व्यवसाय/i,/subsid|सब्सिडी|yojana/i,/install|process|स्थापना/i,/book|survey|visit|सर्वे/i];
 return <div className="advisor"><h2>EXDELLS Solar Advisor</h2><p>Rule-based guidance using your current estimate. Choose a topic or type a short question.</p>
 <div className="choices">{['English','हिन्दी','Hinglish'].map((l,i)=><button key={l} aria-pressed={i===lang} onClick={()=>language(i)}>{l}</button>)}</div>
 <div lang={lang===1?'hi':lang===2?'hi-Latn':'en'}><div className="questions">{topics.map((t,i)=><button key={i} aria-pressed={i===topic} onClick={()=>choose(i)}>{t[lang]}</button>)}</div>
 <form onSubmit={e=>{e.preventDefault();const i=[4,1,2,6,3,5,0].find(i=>patterns[i].test(question));choose(i??7)}}><input maxLength={200} required aria-label="Ask about solar" value={question} onChange={e=>ask(e.target.value)} placeholder={['Ask about solar…','सवाल पूछें…','Sawaal poochhein…'][lang]}/><button>→</button></form>
 <blockquote role="status">{answers[topic][lang]}</blockquote><a className="gold-action" href={link+'&topic='+encodeURIComponent(topics[topic]?.[0]||'Other')}>{['Request a site assessment','साइट सर्वे का अनुरोध करें','Site survey request karein'][lang]} ↗</a></div></div>
}
