import {describe,expect,it,vi} from 'vitest';
import {createController,type FleetDay} from './fleet-celebration';
const DAY: FleetDay={today:'2027-01-01',paid:12,required:12,income:3000000,allPaid:true};
function setup(){
 let clock=1000,allowed=true,summary:FleetDay|null=DAY,party:{total:string;count:string}|null=null;
 const claim=vi.fn(async (_day:string):Promise<{data?:unknown;error?:unknown}>=>({data:true}));
 const show=vi.fn((s:FleetDay)=>{party={total:String(s.income),count:String(s.paid)}});
 const clear=vi.fn(()=>{party=null});
 const c=createController({eligible:s=>!!s?.allPaid&&s.required>0&&allowed,party:()=>party,clear,summary:()=>summary,claim,show,now:()=>clock});
 return {c,claim,show,clear,allow:(x:boolean)=>{allowed=x},summary:(x:FleetDay|null)=>{summary=x},time:(x:number)=>{clock=x}};
}
describe('fleet celebration controller',()=>{
 it('never claims when ineligible or there are no required payments; claims once after all paid',async()=>{
  const {c,claim,show,allow}=setup();
  await c.check(null);await c.check({...DAY,allPaid:false});await c.check({...DAY,required:0});
  allow(false);await c.check(DAY);expect(claim).not.toHaveBeenCalled();allow(true);
  await c.check(DAY);await c.check(DAY);
  expect(claim).toHaveBeenCalledExactlyOnceWith(DAY.today);expect(show).toHaveBeenCalledExactlyOnceWith(DAY);
 });
 it('concurrent refreshes cannot duplicate a claim; another device winning suppresses display',async()=>{
  const {c,claim,show}=setup();let release!:(x:{data:boolean})=>void;
  claim.mockImplementationOnce(()=>new Promise(r=>{release=r}));
  const first=c.check(DAY);await c.check(DAY);await c.check(DAY);expect(claim).toHaveBeenCalledTimes(1);
  release({data:false});await first;await c.check(DAY);expect(claim).toHaveBeenCalledTimes(1);expect(show).not.toHaveBeenCalled();
 });
 it('errors retry after 30 seconds, online resets backoff',async()=>{
  const {c,claim,show,time}=setup();
  claim.mockResolvedValueOnce({error:'offline'}).mockResolvedValueOnce({data:null});
  await c.check(DAY);time(30999);await c.check(DAY);expect(claim).toHaveBeenCalledTimes(1);
  time(31000);await c.check(DAY);expect(claim).toHaveBeenCalledTimes(2);expect(show).not.toHaveBeenCalled();
  c.resetRetry();await c.check(DAY);expect(show).toHaveBeenCalledTimes(1);
 });
 it('locks or day changes while claim pending never expose stale payment details',async()=>{
  const {c,claim,show,allow,summary}=setup();let release!:(x:{data:boolean})=>void;
  claim.mockImplementationOnce(()=>new Promise(r=>{release=r}));
  const first=c.check(DAY);allow(false);release({data:true});await first;expect(show).not.toHaveBeenCalled();
  allow(true);await c.check(DAY);expect(show).not.toHaveBeenCalled();
  const next={...DAY,today:'2027-01-02'};summary(next);await c.check(next);
  expect(show).toHaveBeenCalledExactlyOnceWith(next);
 });
 it('clears stale displayed amount or paid count without claiming again; new day uses fresh summary',async()=>{
  const {c,claim,show,clear,summary}=setup();await c.check(DAY);
  await c.check({...DAY,income:4000000});expect(clear).toHaveBeenCalledTimes(1);expect(claim).toHaveBeenCalledTimes(1);
  const next={...DAY,today:'2027-01-02',income:4200000};summary(next);await c.check(next);
  expect(show).toHaveBeenCalledTimes(2);expect(show).toHaveBeenLastCalledWith(next);
 });
});
