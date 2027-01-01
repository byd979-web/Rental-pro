import {expect,it} from 'vitest';
import {balance,price,debtDays,rating} from './driver-metrics';
const today='2027-01-01';
const r={id:'a',from:'2026-12-30'};
const b=balance({id:'d',name:'Ali'},today,{
  rentals:()=>[r],total:()=>600000,operations:()=>[
    {rental:'a',amount:300000},{rental:'b',amount:1},{rental:'a',amount:-1}],
  payment:o=>o.amount>0,normalize:n=>String(n).toLowerCase(),
  fines:()=>[{driver:'d'},{driver:'d',void:true},{paid:true}],
  fineWho:()=> 'ALI',owed:()=>75000,due:f=>f.paid?0:75000,
  open:()=>true,deposit:()=>900000
});
it('uses only eligible payments, separates deposits and outstanding fines',()=>{
  expect(b).toMatchObject({acc:600000,paid:300000,dep:900000,fu:75000,fo:150000,bal:-375000});
  expect(debtDays(b,()=>300000)).toBe('1,3');
  expect(rating(b,today,()=>300000,()=>[])).toMatchObject({days:2,dd:1,debt:300000,pPay:5,fines:2,unpaid:1,pFine:11,sc:84,stars:4});
});
it('preserves rental order and uses the last billable day after return',()=>{
  const closed={...r,from:'2026-12-31',end:today};
  const R=[closed,r];
  const open=(x:{end?:string})=>!x.end;
  const daily=(_:unknown,date?:string)=>date==='2026-12-31'?50:100;
  const shift=(d:string,n:number)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10);
  expect(price({R},today,open,daily,shift)).toBe(100);
  expect(price({R:[closed]},today,open,daily,shift)).toBe(50);
  expect(R[0]).toBe(closed);
});
it('handles empty rentals, zero price and credit',()=>{
  expect(rating({...b,R:[]},today,()=>1,()=>[])).toBeNull();
  expect(debtDays(b,()=>0)).toBe('');
  expect(debtDays({...b,bal:1},()=>1)).toBe('');
  expect(rating({...b,paid:700000},today,()=>0,()=>[])?.debt).toBe(0);
});
it('restricts damage to valid return acts and caps all three penalties',()=>{
  const act={rental:'a',type:'in',damageSum:'12'};
  const score=rating({...b,Fi:Array(10).fill({})},today,()=>1,()=>[
    act,act,act,{...act,void:true},{...act,type:'out'},{...act,rental:'b'}]);
  expect(score).toMatchObject({dmg:3,pDmg:20,pPay:50,pFine:25,sc:5,stars:1});
});
