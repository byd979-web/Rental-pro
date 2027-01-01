// Control the once-per-day celebration. All data and the actual server claim
// are supplied by the existing application; this module never writes payments.
export type FleetDay = {today:string; paid:number; income:number; allPaid:boolean; required:number};
type Party = {total?: string; count?: string};
type Deps<T extends FleetDay> = {
  eligible:(s:T|null)=>boolean;
  party:()=>Party|null;
  clear:()=>void;
  summary:()=>T|null;
  claim:(day:string)=>Promise<{data?:unknown;error?:unknown}>;
  show:(s:T)=>void;
  now:()=>number;
};
export function createController<T extends FleetDay>(d:Deps<T>) {
  let doneDay='', requesting=false, retryAt=0;
  async function check(s:T|null):Promise<void> {
    const p=d.party();
    if(p&&(!d.eligible(s)||!s||doneDay!==s.today||p.total!==String(s.income)||p.count!==String(s.paid)))d.clear();
    if(!s||!d.eligible(s)||doneDay===s.today||requesting||d.now()<retryAt)return;
    requesting=true;
    try {
      const {data,error}=await d.claim(s.today);
      if(error||typeof data!=='boolean')throw new Error('claim');
      doneDay=s.today;
      if(!data)return;
      const current=d.summary();
      if(!current||!d.eligible(current)||current.today!==doneDay)return;
      d.show(current);
    } catch {
      retryAt=d.now()+30000;
    } finally { requesting=false; }
  }
  return {check, resetRetry:()=>{retryAt=0}};
}
