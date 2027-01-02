// Extract actual executable declarations from the app, independent of formatting.
// Fail on missing/duplicate declarations; never substitute copies or skip assertions.
const assert=require('node:assert/strict'),ts=require('../web/node_modules/typescript');
module.exports=(input,names)=>{
 const start='<script>\nconst $=';
 const code=input.includes(start)?'const $='+input.split(start)[1].split('</script>')[0]:input;
 const sf=ts.createSourceFile('inline.js',code,ts.ScriptTarget.ES2020,true,ts.ScriptKind.JS);
 assert.equal(sf.parseDiagnostics.length,0,'Cannot parse actual inline source');
 return names.map(name=>{
  const matches=sf.statements.filter(s=>ts.isFunctionDeclaration(s)&&s.name?.text===name||ts.isVariableStatement(s)&&s.declarationList.declarations.some(d=>ts.isIdentifier(d.name)&&d.name.text===name));
  assert.equal(matches.length,1,'Expected one inline declaration: '+name);
  return matches[0].getText(sf);
 }).join('\n');
};
