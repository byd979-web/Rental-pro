import { describe, expect, it } from 'vitest';
import { periodBounds, periodKey, pickKey, quarterStart } from './report-period';

// Эски index.html формулалари (v375) сўзма-сўз кўчирилган: янги TypeScript улар билан бир хил бўлиши керак.
function legacy(today: string) {
  const ym = today.slice(0, 7);
  const calAdd = (s: string, n: number) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const day = (n: number) => calAdd(today, n);
  const qStart = () => today.slice(0, 5) + String(Math.floor((+today.slice(5, 7) - 1) / 3) * 3 + 1).padStart(2, '0') + '-01';
  let rf = '', rt = '', repPicked = '';
  const repBounds = (k: string): [string, string] => [k === 'a' ? '' : k === 'm' ? ym + '-01' : k === 'q' ? qStart() : k === 'y' ? today.slice(0, 4) + '-01-01' : day(-(k as unknown as number)), k === 'a' ? '' : today];
  const repPick = (k: string) => { [rf, rt] = repBounds(k); repPicked = ['0', '6', 'm', 'q', 'y', 'a'].includes(k) ? k : ''; };
  const repKey = () => { if (repPicked) { const [a, b] = repBounds(repPicked); if (rf === a && rt === b) return repPicked; repPicked = ''; } if (!rf && !rt) return 'a'; if (rt !== today) return 'c'; if (rf === today) return '0'; if (rf === day(-6)) return '6'; if (rf === ym + '-01') return 'm'; if (rf === qStart()) return 'q'; if (rf === today.slice(0, 4) + '-01-01') return 'y'; return 'c'; };
  return { qStart, repBounds, repPick, repKey, set: (a: string, b: string, p: string) => { rf = a; rt = b; repPicked = p; }, get: () => ({ rf, rt, repPicked }) };
}

const DAYS: string[] = [];
for (let t = Date.parse('2026-12-25T00:00:00Z'); t <= Date.parse('2028-01-05T00:00:00Z'); t += 864e5) DAYS.push(new Date(t).toISOString().slice(0, 10));
// Тугмалар беради: '0','6','m','q','y','a'; рақамли кунлар ҳам (масалан 30, 90) эски формулада ишлайди.
const KEYS = ['0', '6', 'm', 'q', 'y', 'a', '30', '90'];

describe('report period = old formulas', () => {
  it('quarter start and bounds match every day of a year and a leap year edge', () => {
    for (const t of DAYS) {
      const L = legacy(t);
      expect(quarterStart(t)).toBe(L.qStart());
      for (const k of KEYS) expect(periodBounds(k, t)).toEqual(L.repBounds(k));
    }
  });
  it('lit button matches after each press and after dates change', () => {
    for (const t of DAYS) {
      for (const k of KEYS) {
        const L = legacy(t);
        L.repPick(k);
        const s = L.get();
        expect(pickKey(k)).toBe(s.repPicked);
        const want = L.repKey();
        expect(periodKey(s.rf, s.rt, s.repPicked, t)).toEqual({ key: want, picked: L.get().repPicked });
        // сана қўлда ўзгартирилса: эсдаги тугма унутилади
        for (const [a, b] of [['2026-01-01', t], [t, t], ['', ''], [t, '2030-01-01'], [periodBounds('6', t)[0], t]]) {
          L.set(a, b, s.repPicked);
          const w = L.repKey();
          expect(periodKey(a, b, s.repPicked, t)).toEqual({ key: w, picked: L.get().repPicked });
        }
      }
    }
  });
  it('known edge days (1 Jan, quarter start, 7th of month) light the pressed button', () => {
    for (const [t, k] of [['2027-01-01', 'y'], ['2027-01-01', 'q'], ['2027-01-01', 'm'], ['2027-04-01', 'q'], ['2027-01-07', '6'], ['2027-01-07', 'm']]) {
      const [a, b] = periodBounds(k, t);
      expect(periodKey(a, b, pickKey(k), t).key).toBe(k);
    }
  });
});
