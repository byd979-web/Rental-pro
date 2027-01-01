const assert=require('node:assert/strict');const {validate,run,embed}=require('../scripts/sync-release-history.cjs');
const data=run(true),current=data[0],next={...current,build:current.build+1,version:'2.0.1',major:[],features:[],fixes:['Synthetic patch']};
assert.doesNotThrow(()=>validate([next,...data],next.build));assert.throws(()=>validate(data,next.build));assert.throws(()=>validate([{...next,version:'2.1.0'},...data],next.build));
assert.doesNotThrow(()=>validate([{...next,version:'2.1.0',features:['New feature']},...data],next.build));assert.doesNotThrow(()=>validate([{...next,version:'3.0.0',major:['New generation']},...data],next.build));assert.throws(()=>validate([{...next,fixes:[]},...data],next.build));assert.throws(()=>validate([{...next,version:null},...data],next.build));
assert(!embed([{...next,fixes:['</script>']}]).includes('"</script>"'));console.log('8 release metadata checks passed');
