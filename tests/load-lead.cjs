const ts=require('typescript');
const source=require('fs').readFileSync(require.resolve('../src/lib/submit-lead.ts'),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
Function('exports','require',compiled)(exports,name=>name==='./delivery'?require('../src/lib/delivery.ts'):require(name));
