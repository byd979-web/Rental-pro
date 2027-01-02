declare const CAL_MN:string[];
// BEGIN PART date-basic
const iso=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// Read-only views. Source amounts and payment allocation stay in existing helpers.
const rpTashkentDate=(now:Date=new Date())=>new Date(now.getTime()+18000000).toISOString().slice(0,10);
// END PART date-basic
// BEGIN PART date-long
const dLong=(d:string)=>+d.slice(8)+' '+CAL_MN[+d.slice(5,7)-1].toLowerCase();
// END PART date-long
// BEGIN PART date-format
const fdt=(d:string|null|undefined)=>/^\d{4}-\d\d-\d\d/.test(d||'')?d!.slice(8,10)+'.'+d!.slice(5,7)+'.'+d!.slice(0,4):(d||'');
// END PART date-format
