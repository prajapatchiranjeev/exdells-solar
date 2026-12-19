'use client';
import {useState} from 'react';
import {estimate,propertyTypes} from '@/lib/solar-plan';

const format=(v:number)=>Math.round(v).toLocaleString('en-IN');
export default function Calculator(){
 const [bill,setBill]=useState('5000'),[area,setArea]=useState('500'),[tariff,setTariff]=useState('7');
 const [property,setProperty]=useState<string>('Residential'),[state,setState]=useState('Rajasthan');
 const valid=bill!==''&&area!==''&&tariff!==''&&+tariff>=1&&+tariff<=100&&+bill>=0&&+bill<=100000000&&+area>=0;
 const r=estimate(+bill,+area,+tariff);
 const query=new URLSearchParams({customer:property.toLowerCase(),state,monthly_bill:bill,area,tariff,via:"Savings",capacity:r.capacity.toFixed(1)+' kW'});
 return <div className="meter-desk"><div className="meter-fields"><label>Property type<select aria-label="Property type" value={property} onChange={e=>setProperty(e.target.value)}>{propertyTypes.map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Location<select aria-label="Location" value={state} onChange={e=>setState(e.target.value)}><option>Rajasthan</option><option>Other state</option></select></label>
 <label>Monthly bill (₹)<input type="number" min="0" max="100000000" value={bill} onChange={e=>setBill(e.target.value)}/></label>
 <label>Usable roof (sq ft)<input type="number" min="0" value={area} onChange={e=>setArea(e.target.value)}/></label>
 <label>Tariff (₹ per unit)<input type="number" step=".1" min="1" max="100" value={tariff} onChange={e=>setTariff(e.target.value)}/></label>
 <label className="meter-scale">Adjust bill
 <input aria-label="Monthly bill slider in rupees" style={{backgroundSize:Math.min(100,Math.max(0,+bill/200))+"% 4px,100% 4px"}} type="range" min="0" max={Math.max(20000,Math.min(+bill,100000000))} step="100" value={Math.min(+bill,100000000)} onChange={e=>setBill(e.target.value)}/>
 <output>₹{format(+bill)}</output></label>
 <p className="meter-note">Allow 100 sq ft/kW and 120 units/kW per month. Planning limit: 20 kW. Shading, self-consumption and utility rules affect the result.</p></div>
 <div className="meter-results" aria-live="polite">{valid?<><div className="kicker">Indicative monthly savings</div><strong className="rupees">₹{format(r.savings)}</strong>
 <div className="meter-cap"><span>Solar share of use</span><strong>{r.consumption?Math.round(r.generation/r.consumption*100):0}%</strong></div>
 <div className="energy-bars" role="img" aria-label={`Estimated generation ${format(r.generation)} of ${format(r.consumption)} units used monthly`}><span style={{width:(r.consumption?100*r.generation/r.consumption:0)+'%'}}/></div>
 <div className="energy-ledger"><span>Solar generation<strong>{format(r.generation)} <small>kWh</small></strong></span><span>Estimated use<strong>{format(r.consumption)} <small>kWh</small></strong></span></div><p>Monthly estimates · 1 unit = 1 kWh</p>
 <dl><div><dt>System capacity</dt><dd>{r.capacity.toFixed(1)} kW</dd></div><div><dt>Potential annual savings</dt><dd>₹{format(r.annual)}</dd></div></dl>
 <p>Sizing limit · {r.limit}</p><a className="gold-action" href={'/contact?'+query}>Assess this estimate ↗</a><a className="advanced" href={"/calculator?"+query}>Roof planner, advisor &amp; PDF ↗</a></>:<p>Enter a bill and roof area of zero or more, and a tariff from ₹1 to ₹100.</p>}</div></div>;
}
