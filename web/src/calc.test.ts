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

describe('янги ҳайдовчи: 2-ойдан арзонроқ нарх', () => {
  const r0 = rent({ from: '2026-11-01', daily: 400000, daily2: 350000 });
  it('2-ой 1-декабрдан бошланади', () => {
    const { c, r } = calc(r0);
    expect(c.d2From(r)).toBe('2026-12-01');
    expect(c.rdaily(r, '2026-11-30')).toBe(400_000);
    expect(c.rdaily(r, '2026-12-01')).toBe(350_000);
  });
  it('ноябр 30 кун × 400 000 + декабр 29 кун × 350 000 = 22 150 000', () => {
    const { c, r } = calc(r0);
    expect(c.rtotal(r)).toBe(30 * 400_000 + 29 * 350_000);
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
