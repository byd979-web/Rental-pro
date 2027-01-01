import { describe, expect, it } from 'vitest';
import { currentPermits, permitStamp, permitsFor, vehicleDeadline } from './document-permits';
const initial = {vehicle:'c',driver:'a',kind:'proxy'};
const rows = [
  {...initial,id:'old',set:'2026-12-01',until:'2026-12-31'},
  {...initial,id:'new',set:'2026-12-30',until:'2027-01-31'},
  {...initial,id:'foreign',driver:'b',set:'2026-12-31',until:'2027-12-31'},
  {...initial,id:'void',set:'2027-01-01',until:'2028-01-01',void:true},
  {...initial,id:'liab',kind:'liab',until:'2027-05-01'},
];
const active = [{vehicle:'c',driver:'a'}];
describe('current document selection (read only)',()=>{
  it('selects newest exact driver/machine/type, retains source records',()=>{
    const before=JSON.stringify(rows), current=currentPermits(rows,active,()=>true);
    expect(current.map(p=>p.id)).toEqual(['new','foreign','liab']);
    expect(permitsFor('vehicle','c',false,current,()=>active).map(p=>p.id)).toEqual(['new','liab']);
    expect(permitsFor('vehicle','c',true,rows,()=>active).map(p=>p.id)).toEqual(['old','new','liab','foreign']);
    expect(vehicleDeadline('2026-12-31','proxyUntil','c',()=>active,()=>current)).toBe('2027-01-31');
    expect(vehicleDeadline('','liabilityUntil','c',()=>active,()=>current)).toBe('2027-05-01');
    expect(JSON.stringify(rows)).toBe(before);
  });
  it('uses update history before expiry and breaks equal stamps by later expiry',()=>{
    const first={...initial,id:'a',ts:5,until:'2029-01-01'};
    const updated={...initial,id:'b',history:[{changed:'2027-01-02'}],until:'2027-04-01'};
    const tie={...updated,id:'c',until:'2027-05-01'};
    expect(permitStamp(updated)).toBe(Date.parse('2027-01-02'));
    expect(currentPermits([first,updated,tie],[],()=>false).map(p=>p.id)).toEqual(['c']);
  });
  it('hides ended pair, retains newly issued permit and handles void rental',()=>{
    const ended=[{vehicle:'c',driver:'a',end:'2026-12-15'}];
    expect(currentPermits(rows,ended,()=>false).map(p=>p.id)).toEqual(['new','foreign']);
    expect(currentPermits(rows,ended.map(r=>({...r,void:true})),()=>false).map(p=>p.id)).toEqual(['new','foreign','liab']);
  });
  it('does not show foreign or ambiguous active permit; legacy value only if no pair exists',()=>{
    const other=[rows[2]];
    expect(vehicleDeadline('2026-12-31','proxyUntil','c',()=>active,()=>other)).toBe('');
    expect(vehicleDeadline('2026-12-31','proxyUntil','c',()=>active,()=>[])).toBe('2026-12-31');
    expect(vehicleDeadline('2026-12-31','proxyUntil','c',()=>[],()=>rows)).toBe('');
    expect(vehicleDeadline('2026-12-31','proxyUntil','c',()=>[...active,{vehicle:'c',driver:'b'}],()=>rows)).toBe('');
    expect(vehicleDeadline('2026-12-31','insuranceUntil','c',()=>{throw Error('must not read rentals')},()=>{throw Error('must not read permits')})).toBe('2026-12-31');
  });
});
