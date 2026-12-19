import Link from 'next/link';

const topics:Record<string,[string,string,string,string]>={
 'residential-solar':['How much solar does my home need?','Divide average monthly consumption in kWh by 120 for an initial kW estimate. A home using 360 kWh a month starts at 3 kW in our model. Check that the roof, sanctioned load and connection can support it.','What if the bill changes in summer?','Use a full year of meter readings where possible. Compare the annual average with cooling-season demand and check which appliances run in daylight.'],
 'commercial-solar':['How does a commercial assessment differ?','A business needs an operating schedule alongside its bills. Compare working days, weekends and seasonal closures. Daytime consumption can absorb generation directly, while unused output depends on export rules.','Which charges might remain?','Ask the engineer to separate energy, demand and fixed charges. A lower energy import may leave other parts of the bill unchanged.'],
 'housing-society-solar':['Which meter should the society start with?','Identify the meter serving shared facilities. List lifts, pumps, lighting and their operating hours. Individual flat consumption belongs in a separate review unless the utility confirms an applicable arrangement.','What can the committee prepare?','Gather common-area bills, a roof access plan and the association’s decision process. Record reserve space for tanks, maintenance and future repairs.'],
 'on-grid-solar':['How does rooftop solar work?','Sunlight generates direct current in photovoltaic modules. An inverter converts it to alternating current for building loads. A grid-connected site can import any shortfall and may export surplus under an approved arrangement.','How does net metering work?','A bidirectional meter records imports and exports. The utility accounts for those units under the applicable settlement rules. Check the current billing period, credit treatment and limits for your connection.'],
 'hybrid-solar':['Can solar keep my home running during a power cut?','Only a design with suitable backup capability can power selected loads during an outage. Check the inverter’s backup rating and the battery’s usable energy separately.','How do I choose loads for backup?','List the essential appliances with their wattage, starting demand and hours of use. Ask for a design showing what can run together and for how long.'],
 'off-grid-solar':['What determines off-grid capacity?','Daily energy use, peak simultaneous demand and the time between reliable charging periods all matter. Include night-time loads and seasonal changes when discussing storage.','Can I use the savings calculator for storage?','The estimator gives a preliminary solar capacity. It does not size batteries or prove that an isolated site can operate through low-generation days.'],
 'pm-surya-ghar':['How can I check PM Surya Ghar eligibility?','Start with the residential electricity connection and the official portal. Confirm the consumer category, current scheme rules and vendor requirements with your DISCOM before ordering equipment. A calculator result cannot confirm eligibility.','Can a society apply for shared facilities?','Check the current group housing or RWA provisions for common facilities with the portal and DISCOM. Keep the shared meter details separate from individual household applications.']
};
const extra=[
 ['How are electricity savings calculated?','At 120 kWh per kW per month, a 3 kW model produces 360 kWh. At an illustrative ₹7 per kWh, full offset gives ₹2,520 a month if consumption is at least 360 kWh. Export settlement, use patterns, shading and fixed charges can change the result.','/calculator'],
 ['How many panels make up a 5 kW system?','Divide the target watts by the rated watts per module and round up. For example, 5,000 W divided by 560 W needs nine modules, totalling 5.04 kW DC. Confirm the actual module rating, layout and inverter compatibility.','/calculator#roof'],
 ['How does rooftop area affect system size?','Our preliminary allowance is 100 sq ft of usable area per kW. A clear 300 sq ft therefore limits this model to 3 kW. Remove shaded or inaccessible areas before estimating. The calculator also caps planning at 20 kW.','/calculator#roof'],
 ['What happens during a professional site survey?','The team compares your bills and meter details with usable roof dimensions, shade, access, roof condition and the electrical connection. Ask which structural checks and utility approvals are still pending before accepting a quotation.','/blog/solar-rooftop-site-assessment']
];
export function Sources(){
 return <p className="source-line">Further reading · <a href="https://www.energy.gov/cmei/systems/solar-integration-inverters-and-grid-services-basics">Inverter basics</a> · <a href="https://rerc.rajasthan.gov.in/rerc-user-files/regulations">Rajasthan electricity regulations</a> · <a href="https://mnre.gov.in/offerings/schemes-and-services/details/grid-connected-rooftop-solar-programme-QTO1IjMtQWa">MNRE rooftop guidance</a> · <a href="https://pmsuryaghar.gov.in/">PM Surya Ghar portal</a></p>
}
export function Guidance({slug}:{slug?:string}){
 const selected=slug?topics[slug]:null;
 if(slug&&!selected)return null;
 const items=selected?[[selected[0],selected[1],'/calculator'],[selected[2],selected[3],'/contact']]:
 [...Object.entries(topics).flatMap(([key,v])=>[[v[0],v[1],'/services/'+key],...(key==='on-grid-solar'?[[v[2],v[3],'/services/'+key]]:[])]),...extra];
 return <section className="wrap reading" id="solar-answers">
  <span className="eyebrow">EXDELLS · Planning notes</span>
  <h2>Before you decide.</h2>
  {items.map(([q,a,href])=><div className="answer-row" key={q}><h3>{q}</h3><div><p>{a}</p>
  {!slug&&<Link href={href}>{href.includes('calculator')?'Try the estimate':href.includes('blog')?'Read the checklist':'Explore the service'} →</Link>}</div></div>)}
  {slug&&<p><Link href="/projects">View installation photographs →</Link> &nbsp; <Link href="/faqs">More solar answers →</Link></p>}
  <Sources/>
 </section>
}
