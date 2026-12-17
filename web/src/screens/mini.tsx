// Ҳайдовчининг кичик расми (эски коддаги dImg(d,cls) билан бир хил). Сарлавҳа олдида cls='drv-mini', тўловларда 'pay-dimg'.
export type MiniD = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null | undefined;

export function Mini({ m, cls = 'drv-mini' }: { m: MiniD; cls?: string }) {
  if (!m) return null;
  if (m.src) return <img className={cls + (m.stk ? ' stk' : '')} src={m.src} alt="" data-zoom={m.stk ? m.zoom : undefined} />;
  return <span className={cls + ' drv-ini'}>{m.ini}</span>;
}
