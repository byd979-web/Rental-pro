import {expect,it} from 'vitest';
import {drivers,driverGroups,fleet,sortDrivers} from './list-filters';

it('filters by VIN before counting and never classifies void vehicles',()=>{
  const cars = [{name:'A',vin:'ab1'},{name:'B',vin:'AB2'},{name:'C',void:true,vin:'ab3'},{name:'D'}];
  const seen:string[]=[];
  const result=fleet(cars,'Ab','free',v=>{seen.push(v.name);return v.name==='B'?'free':'rent'});
  expect(seen).toEqual(['A','B']);
  expect(result.chips.map(c=>c.n)).toEqual([2,1,1,0,0]);
  expect(result.visible).toEqual([cars[1]]);
  expect(result.chips.filter(c=>c.on).map(c=>c.id)).toEqual(['free']);
});
it('keeps second phone, licence and passport searchable without deleted drivers',()=>{
  const d={name:'A',phone2:'123',passport:'PP',license:'Lx'};
  for(const q of ['123','pp','LX'])expect(drivers([d,{...d,void:true}],q)).toEqual([d]);
});
it('preserves black list, classic label and zero counts',()=>{
  const items=[{name:'B'},{name:'C'}];
  for(const classic of [true,false]){
    const result=driverGroups(items,'black',classic,d=>d.name==='B'?'black':'off');
    expect(result.visible).toEqual([items[0]]);
    expect(result.chips.map(c=>c.n)).toEqual([2,0,1,1]);
    expect(result.chips[2].text).toBe(classic?'Фаол эмас':'Пассив');
  }
});
it('orders current, former with debt, then others by name without mutating inputs',()=>{
  const items=['C','B','A','D'].map(name=>({name}));
  const out=sortDrivers(items,d=>({R:d.name==='A'?[]:[d.name==='D'],bal:d.name==='C'?0:-1}),(active:boolean)=>active);
  expect(out.map(x=>[x.d.name,x.g,x.left])).toEqual([['D',0,false],['B',1,true],['A',2,false],['C',2,true]]);
  expect(items.map(d=>d.name)).toEqual(['C','B','A','D']);
});
