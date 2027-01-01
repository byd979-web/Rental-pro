import {describe,expect,it} from 'vitest';
import * as fleet from './occupancy';
const today='2027-01-01';
const base={vehicle:'a',driver:'d',daily:300000,from:'2026-12-20'};
describe('fleet occupancy',()=>{
 it('keeps assignment, date boundaries and legacy tenant names',()=>{
  expect(fleet.assignedNow(base,today)).toBe(true);
  for(const patch of [{void:true},{from:'2027-01-02'},{end:today},{driver:' ',tenant:''},{daily:0,to:'2026-12-31'}])expect(fleet.assignedNow({...base,...patch},today)).toBe(false);
  expect(fleet.assignedNow({...base,driver:null,tenant:'old',daily:0,to:today},today)).toBe(true);
 });
 it('keeps first/last assignment selection rules and excludes paused vehicles',()=>{
  const later={...base,from:'2026-12-31',pauses:[{from:today}]};
  const V=[{id:'a'},{id:'b'}],R=[base,later,{...base,vehicle:'b'}];
  expect(fleet.activeCars(V,R,today)).toEqual([R[2]]);
  expect(fleet.carKind(V[0],R,today)).toBe('rent');
  expect(fleet.carKind(V[0],[later],today)).toBe('off');
  expect(fleet.vehicleLabel(V[0],later,today)).toBe('Пассив');
  expect(fleet.vehicleLabel(V[0],true,today)).toBe('Ижарада');
 });
 it('does not modify source or hide status of repair/passive vehicles',()=>{
  const v={id:'a',status:'Таъмирда'},r={...base,end:today};
  const before=JSON.stringify([v,r]);
  expect(fleet.carKind(v,[r],today)).toBe('fix');
  expect(fleet.vehicleLabel(v,false,today)).toBe('Таъмирда');
  expect(fleet.carKind({...v,status:'Фаол эмас'},[r],today)).toBe('off');
  expect(fleet.carKind({...v,void:true},[r],today)).toBe('');
  expect(JSON.stringify([v,r])).toBe(before);
 });
});
