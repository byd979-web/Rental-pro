// Unsaved fine payment form state. Owned by one fine/mode, never written to the database.
export type FineDraft = { date?:string; amount?:string; method?:string; exp?:boolean; auto?:string };
export function fineDraftPatch(d:FineDraft|undefined,name:string,value:string|boolean):FineDraft {
 const next={...d};
 if(name==='date'||name==='amount'||name==='method'||name==='auto'){
   if(typeof value==='string')next[name]=value;
 } else if(name==='exp'&&typeof value==='boolean')next.exp=value;
 return next;
}
