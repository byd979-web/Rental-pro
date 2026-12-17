// Ҳайдовчи карточкасидаги бўлим сарлавҳаси олдидаги кичик расм (эски коддаги dImg(d,'drv-mini') билан бир хил).
export type MiniD = { src?: string; stk?: boolean; zoom?: string; ini?: string } | null | undefined;

export function Mini({ m }: { m: MiniD }) {
  if (!m) return null;
  if (m.src) return <img className={'drv-mini' + (m.stk ? ' stk' : '')} src={m.src} alt="" data-zoom={m.stk ? m.zoom : undefined} />;
  return <span className="drv-mini drv-ini">{m.ini}</span>;
}
