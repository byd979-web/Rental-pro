import { describe, expect, it } from 'vitest';
import { searchData } from './search-data';

const source = {
  contracts: () => [{id: 1, tenant: 'Али', phone: '101', property: 'p'}],
  properties: () => [{id: 'p', name: 'Уй', address: 'Боғ 5'}],
  vehicles: () => [{id: 2, name: 'BYD', plate: 'AA01'}, {id: 3, name: 'BYD', void: true}],
  drivers: () => [{id: 4, name: 'Али', license: 'TEST-L', passport: 'TEST-P', phone: '102'}],
  operations: () => [
    {id: 5, kind: 'in', date: '2027-01-01', type: 'Ижара', amount: 12000, contract: '1', method: 'карта'},
    {id: 6, kind: 'out', date: '2027-01-02', type: 'Сарф', amount: '500', note: 'мой'}
  ],
  propertyName: (id?: string) => id === 'p' ? 'Уй' : undefined,
  tenant: (id?: string) => id === '1' ? 'Али' : undefined,
  investor: () => 'И',
  formatAmount: (op: {kind: string}) => op.kind === 'in' ? '12 000 <small class="usd">$1</small>' : '500'
};

describe('A8 search data', () => {
  it('skips all reads for empty input', () => {
    expect(searchData('', new Proxy(source, {get() { throw Error('unexpected read'); }}))).toEqual({query: '', rows: []});
  });
  it('preserves order, linked tenant and property, mixed case and whitespace', () => {
    expect(searchData('аЛИ', source).rows.map(x => x.id)).toEqual(['1', '4', '5']);
    expect(searchData('УЙ', source).rows.map(x => x.id)).toEqual(['1', 'p']);
    expect(searchData(' BYD', source).rows).toEqual([]);
    expect(searchData('byd', source).rows).toEqual([{kind: 'vehicle', id: '2', title: 'BYD', info: 'AA01'}]);
  });
  it('matches licence and passport and keeps the displayed fields', () => {
    for (const q of ['test-l', 'TEST-P', '102']) {
      expect(searchData(q, source).rows).toEqual([{kind: 'driver', id: '4', title: 'Али', info: '102, TEST-P'}]);
    }
  });
  it('keeps signs, USD text and optional operation details', () => {
    expect(searchData('12000', source).rows).toEqual([{kind: 'operation', id: '5', title: 'Ижара',
      info: '2027-01-01, Али, И, карта', inc: true, amt: '+12 000 ', sub: '$1'}]);
    expect(searchData('мой', source).rows).toEqual([{kind: 'operation', id: '6', title: 'Сарф',
      info: '2027-01-02, И, мой', inc: false, amt: '−500', sub: ''}]);
  });
});
