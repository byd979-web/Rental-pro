// 8-босқич, 1-қадам (29.12): пул қоидалари учун автоматик синовлар (Vitest).
// Ҳамма исм, рақам ва сумма ўйлаб топилган. Иловага тегмайди: фақат calc.ts ни текширади.
// Ишга тушириш: cd web && npm test
import { describe, expect, it } from 'vitest';
import { makeCalc, type Data, type Doc } from './calc';

const TODAY = '2026-12-29';
const rent = (x: Doc = {}): Doc => ({ vehicle: 'v1', driver: 'd1', from: '2026-12-20', daily: 100000, offDays: 0, ...x });
const pay = (amount: number, x: Doc = {}): Doc => ({ kind: 'in', type: 'Автомобиль ижараси', rental: 'r1', vehicle: 'v1', amount, date: TODAY, ...x });
const calc = (r: Doc, ops: Doc[] = [], today = TODAY) => {
  const D: Data = { rentals: { r1: r }, ops: Object.fromEntries(ops.map((o, i) => ['o' + i, o])), vehicles: { v1: { plate: '01 A 000 AA' } } };
  const c = makeCalc(D, today);
  return { c, r: { ...r, id: 'r1' } };
};

describe('кунлик ижара ва қарз', () => {
  it('10 кун × 100 000 = 1 000 000, 300 000 тўланса қарз 700 000', () => {
    const { c, r } = calc(rent(), [pay(300000)]);
    expect(c.rtotal(r)).toBe(1_000_000);
    expect(c.rdebt(r)).toBe(700_000);
  });
  it('кун алмашса (эртага) яна бир кунлик ҳақ қўшилади', () => {
    const { c, r } = calc(rent(), [], '2026-12-30');
    expect(c.rtotal(r)).toBe(1_100_000);
  });
  it('ижара ҳали бошланмаган бўлса ҳақ 0', () => {
    const { c, r } = calc(rent({ from: '2027-01-05' }));
    expect(c.rtotal(r)).toBe(0);
  });
  it('қайтарилган машина: тугаш куни ҳисобланмайди, ижара ёпиқ', () => {
    const { c, r } = calc(rent({ end: '2026-12-25' }));
    expect(c.rtotal(r)).toBe(500_000);
    expect(c.ropen(r)).toBe(false);
  });
});

describe('дам олиш, таъмир ва танаффус кунлари', () => {
  it('30 кунда 2 кун дам (асл қоида): 31 кун → 29 кунлик ҳақ', () => {
    const { c, r } = calc(rent({ from: '2026-11-29', offDays: '' }));
    expect(c.rtotal(r)).toBe(2_900_000);
  });
  it('қўлда белгиланган дам олиш кунлари ҳисобланмайди, оралиқдан ташқаридагиси эътиборга олинмайди', () => {
    const { c, r } = calc(rent({ offDates: ['2026-12-25', '2026-12-26', '2026-12-10'] }));
    expect(c.rtotal(r)).toBe(800_000);
  });
  it('танаффус (таъмир) кунлари ҳисобланмайди', () => {
    const { c, r } = calc(rent({ pauses: [{ from: '2026-12-22', to: '2026-12-24', why: 'Таъмир' }] }));
    expect(c.rtotal(r)).toBe(700_000);
  });
  it('танаффус дам олиш куни билан устма-уст келса, икки марта айрилмайди', () => {
    const { c, r } = calc(rent({ offDates: ['2026-12-23'], pauses: [{ from: '2026-12-22', to: '2026-12-24' }] }));
    expect(c.rtotal(r)).toBe(700_000);
  });
});

describe('қисман, ортиқча, бекор қилинган ва депозит тўловлар', () => {
  it('қисман тўлов: қолдиқ қарз', () => {
    const { c, r } = calc(rent(), [pay(250000), pay(250000, { date: '2026-12-28' })]);
    expect(c.rdebt(r)).toBe(500_000);
  });
  it('ортиқча тўлов: қарз манфий бўлмайди', () => {
    const { c, r } = calc(rent(), [pay(1_200_000)]);
    expect(c.rdebt(r)).toBe(0);
  });
  it('бекор қилинган тўлов, депозит ва харажат қарзни камайтирмайди', () => {
    const { c, r } = calc(rent(), [
      pay(300000, { void: true }),
      pay(500000, { type: 'Депозит' }),
      pay(200000, { kind: 'out', type: 'Таъмир' }),
    ]);
    expect(c.rdebt(r)).toBe(1_000_000);
  });
  it('бошқа машинанинг тўлови бу ижарага ёзилмайди', () => {
    const { c, r } = calc(rent(), [pay(300000, { rental: 'r2', vehicle: 'v2' })]);
    expect(c.rdebt(r)).toBe(1_000_000);
  });
});

describe('кунлик нарх рўйхати (ходим «шу кундан шунча» деб киритади)', () => {
  it('нарх йўқ бўлса ҳаммаси бошланғич нархда', () => {
    const { c, r } = calc(rent({ prices: [] }));
    expect(c.rdaily(r)).toBe(100_000);
    expect(c.rtotal(r)).toBe(1_000_000);
  });
  it('25.12 дан 80 000: 5 кун × 100 000 + 5 кун × 80 000 = 900 000', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-25', daily: 80000 }] }));
    expect(c.rdaily(r, '2026-12-24')).toBe(100_000);
    expect(c.rdaily(r, '2026-12-25')).toBe(80_000);
    expect(c.rtotal(r)).toBe(900_000);
  });
  it('нарх қимматлаши ҳам мумкин: 27.12 дан 150 000', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-27', daily: 150000 }] }));
    expect(c.rtotal(r)).toBe(7 * 100_000 + 3 * 150_000);
  });
  it('бир неча нарх, тартибсиз киритилса ҳам сана бўйича: 22.12 дан 90 000, 26.12 дан 120 000', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-26', daily: 120000 }, { from: '2026-12-22', daily: 90000 }] }));
    expect(c.rtotal(r)).toBe(2 * 100_000 + 4 * 90_000 + 4 * 120_000);
  });
  it('келажакдаги нарх бугунги қарзга таъсир қилмайди', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2027-01-05', daily: 50000 }] }));
    expect(c.rtotal(r)).toBe(1_000_000);
    expect(c.rdaily(r)).toBe(100_000);
  });
  it('янги нархли кундаги танаффус янги нархда айрилади', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-25', daily: 80000 }], pauses: [{ from: '2026-12-26', to: '2026-12-27' }] }));
    expect(c.rtotal(r)).toBe(5 * 100_000 + 3 * 80_000);
  });
  it('янги нархли кундаги дам олиш куни ҳисобланмайди', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-25', daily: 80000 }], offDates: ['2026-12-21', '2026-12-28'] }));
    expect(c.rtotal(r)).toBe(4 * 100_000 + 4 * 80_000);
  });
  it('эски «2-ойдан» нарх рўйхат бўлмаса ҳам ишлайди (кўчирилгунча)', () => {
    const { c, r } = calc(rent({ from: '2026-11-01', daily: 400000, daily2: 350000 }));
    expect(c.rtotal(r)).toBe(30 * 400_000 + 29 * 350_000);
  });
  it('рўйхат бўлса эски «2-ойдан» нарх ўқилмайди (икки марта айрилмайди)', () => {
    const { c, r } = calc(rent({ from: '2026-11-01', daily: 400000, daily2: 350000, prices: [{ from: '2026-12-01', daily: 350000 }] }));
    expect(c.rtotal(r)).toBe(30 * 400_000 + 29 * 350_000);
  });
  it('нархли қарзга тўлов: 900 000 дан 300 000 тўланса 600 000', () => {
    const { c, r } = calc(rent({ prices: [{ from: '2026-12-25', daily: 80000 }] }), [pay(300000)]);
    expect(c.rdebt(r)).toBe(600_000);
  });
});

describe('V381 daily price history', () => {
  it('keeps authors, dates and custom fields without sorting the stored array', () => {
    const prices = [
      {from:'2027-01-01',daily:'99000',by:'A',ts:123},
      {from:'2026-12-25',daily:120000,by:'B',ts:122},
    ];
    const lease = rent({prices});
    const c = makeCalc({},TODAY);
    expect(c.plist(lease)).toEqual([prices[1],{...prices[0],daily:99000}]);
    expect(prices[0].daily).toBe('99000');
    expect(c.rdaily(lease)).toBe(120000);
    expect(c.rdaily(lease,'2027-01-01')).toBe(99000);
  });
  it('preserves legacy second-month marker across leap day', () => {
    expect(makeCalc({},TODAY).plist(rent({from:'2024-01-31',daily2:85000})))
      .toEqual([{from:'2024-02-29',daily:85000,old:1}]);
  });
  it('uses each price on its own day and excludes overlapping repair and off days once', () => {
    const lease=rent({from:'2026-12-25', prices:[{from:'2026-12-28',daily:200000}],
      pauses:[{from:'2026-12-26',to:'2026-12-27'},{from:'2026-12-27',to:'2026-12-28'}],
      offDates:['2026-12-27']});
    expect(makeCalc({},TODAY).rtotal(lease)).toBe(300000);
  });
});
