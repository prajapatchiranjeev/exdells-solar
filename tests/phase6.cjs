const {test}=require('node:test');
const assert=require('node:assert/strict');
const ts=require('typescript');
const {readFileSync}=require('node:fs');

function load(path,env,deps={}){
 const source=readFileSync(path,'utf8');
 const compiled=ts.transpileModule(source,{fileName:path,compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText;
 const result={};
 Function('exports','require','process',compiled)(result,k=>deps[k]??require(k),{env});
 return result;
}
function seo(env){return load('src/lib/seo.tsx',env,{'./business':{}})}
test('staging sitemap and index controls stay aligned',async()=>{
 for(const env of [{EXDELLS_NOINDEX:'1'},{VERCEL_ENV:'preview'},{NEXT_PUBLIC_SITE_URL:'https://staging.invalid'}]){
  const settings=seo(env);
  assert.equal(settings.privatePreview,true);
  const app=load('next.config.ts',env).default;
  assert.equal((await app.headers())[0].source,'/:path*');
  const deps={'@/lib/seo':settings,'@/lib/content':{},'@/lib/supabase':{db:()=>assert.fail()}};
  assert.deepEqual(await load('src/app/sitemap.ts',env,deps).default(),[]);
  assert.equal(load('src/app/robots.ts',env,deps).default().rules.disallow,'/');
 }
 assert.equal(seo({NEXT_PUBLIC_SITE_URL:'https://www.exdells.com/'}).privatePreview,false);
});
test('page metadata and JSON-LD escape untrusted text',()=>{
 const {meta,JsonLd}=seo({});
 const title='EXDELLS Solar';
 const result=meta('/blog',title,'Example');
 assert.equal(result.title.absolute,title);
 assert.equal(result.openGraph.url,result.alternates.canonical);
 const name='</script><script>alert(1)</script>';
 const data=JsonLd({nodes:[{name}]}).props.dangerouslySetInnerHTML.__html;
 assert.ok(!data.includes('<'));
 assert.equal(JSON.parse(data)['@graph'][0].name,name);
});
test('sitemap queries only public rows, strips malformed and legacy slugs',async()=>{
 const deps={'@/lib/seo':seo({}),'@/lib/content':{services:[],articles:[],locations:[]},'@/lib/supabase':{db:()=>({from:table=>({select:()=>({eq:(key,value)=>{
  assert.deepEqual([key,value],table==='blogs'?['status','published']:['published',true]);
  return {data:[{slug:'safe'},{slug:'safe'},{slug:'bad?name=value'},{slug:'../../admin'}]};
 }})})})}};
 const map=await load('src/app/sitemap.ts',{},deps).default();
 assert.equal(map.filter(p=>p.url.endsWith('/safe')).length,3);
 assert.ok(!map.some(p=>/admin|\?/.test(p.url)));
});
