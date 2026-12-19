const {test}=require('node:test');
const assert=require('node:assert/strict');
const ts=require('typescript');
const fs=require('node:fs');
const path=require('node:path');
function compile(name){
 const source=fs.readFileSync(path.join(__dirname,'../src/lib',name+'.ts'),'utf8');
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 const exports={};
 Function('exports','require',js)(exports,dependency=>{
  assert.equal(dependency,'./solar-plan');
  return compile('solar-plan');
 });
 return exports;
}
const {assess,defaults,normalise,handoff}=compile('assessment');
test('property aliases and source',()=>{
 for(const alias of ['housing society','housing_society','housing-society-solar'])assert.equal(normalise(alias),'Housing Society');
 assert.equal(normalise('commercial-solar'),'Commercial');
 assert.equal(normalise('home'),'Residential');
 const link=new URL(handoff(defaults,assess(defaults),'Roof planner'),'http://localhost');
 assert.equal(link.searchParams.get('via'),'Roof planner');
});
test('energy and bill inputs agree and respect limits',()=>{
 const a=assess(defaults);
 assert.equal(a.panels,9);assert.equal(a.placed,9);assert.equal(a.savings,4200);
 assert.equal(assess({...defaults,mode:'Consumption'}).generation,600);
 for(const bill of ['','abc','-100','Infinity','100000001'])assert.equal(assess({...defaults,bill}),null);
 for(const tariff of ['0','-1','101'])assert.equal(assess({...defaults,tariff}),null);
 assert.equal(assess({...defaults,bill:'0'}).placed,0);
 const large=assess({...defaults,area:'5000',length:'100',width:'50',bill:'40000'});
 assert.equal(large.capacity,20);assert.equal(large.large,true);
});
test('roof edge allowance, shading and whole module bounds',()=>{
 assert.equal(assess({...defaults,clearance:'10'}).placed,0);
 assert.equal(assess({...defaults,shade:'Heavy shade'}).installed,5);
 assert.equal(assess({...defaults,ratio:'3/6'}).placed,10);
 for(let a=0;a<500;a++){
  const r=assess({...defaults,area:String(a)});
  assert.ok(r.placed<=r.panels&&r.coverage<=100.00001);
 }
});
