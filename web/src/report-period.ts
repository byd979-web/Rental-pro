// «Ҳисобот» даври (8-босқич, 01.01.2027): даврлар ва қайси тугма ёнишини ҳисоблаш энди TypeScript'да.
// Формулалар эски index.html'даги qStart/repBounds/repPick/repKey билан айнан бир хил (report-period.test.ts солиштиради).
// Саналар 'YYYY-MM-DD' матн, Тошкент куни (today) ташқаридан берилади. Ҳеч нарса сақланмайди.

export type PeriodKey = '0' | '6' | 'm' | 'q' | 'y' | 'a';
export const PERIOD_KEYS: readonly PeriodKey[] = ['0', '6', 'm', 'q', 'y', 'a'];

/** Кунни n кун сурилган сана (эски calAdd билан бир хил, UTC ярим тун). */
export function addDays(s: string, n: number): string {
  return new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
}

/** Шу чоракнинг биринчи куни. */
export function quarterStart(today: string): string {
  return today.slice(0, 5) + String(Math.floor((+today.slice(5, 7) - 1) / 3) * 3 + 1).padStart(2, '0') + '-01';
}

/** Давр тугмаси учун [дан, гача]. 'a' — бутун давр: иккаласи ҳам бўш. Рақам — n кун олдиндан бугунгача. */
export function periodBounds(k: string, today: string): [string, string] {
  const ym = today.slice(0, 7);
  const from =
    k === 'a' ? '' : k === 'm' ? ym + '-01' : k === 'q' ? quarterStart(today) : k === 'y' ? today.slice(0, 4) + '-01-01' : addDays(today, -Number(k));
  return [from, k === 'a' ? '' : today];
}

/** Босилган тугма эсда қоладими: фақат маълум даврлар. */
export function pickKey(k: string): string {
  return (PERIOD_KEYS as readonly string[]).includes(k) ? k : '';
}

/**
 * Қайси тугма ёнади. picked — охирги босилган тугма; даврнинг саналари ўзгармаган бўлса у ёнади,
 * акс ҳолда саналардан топилади. Қайтаради: ёнадиган калит ва янги picked ('' — унутилди).
 * 'c' — «Танланган давр».
 */
export function periodKey(rf: string, rt: string, picked: string, today: string): { key: string; picked: string } {
  if (picked) {
    const [a, b] = periodBounds(picked, today);
    if (rf === a && rt === b) return { key: picked, picked };
    picked = '';
  }
  const ym = today.slice(0, 7);
  let key: string;
  if (!rf && !rt) key = 'a';
  else if (rt !== today) key = 'c';
  else if (rf === today) key = '0';
  else if (rf === addDays(today, -6)) key = '6';
  else if (rf === ym + '-01') key = 'm';
  else if (rf === quarterStart(today)) key = 'q';
  else if (rf === today.slice(0, 4) + '-01-01') key = 'y';
  else key = 'c';
  return { key, picked };
}

export const reportPeriod = { addDays, quarterStart, periodBounds, pickKey, periodKey };
