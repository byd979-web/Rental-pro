import { useLayoutEffect, useRef } from 'react';

export function PaymentCelebration({paid, income, motion}: Record<string, unknown>) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!motion) return;
    const animations: Animation[] = [];
    const colors = ['#22c55e','#facc15','#38bdf8','#f472b6','#a78bfa','#fb923c'];
    panel.current?.parentElement?.querySelectorAll<HTMLElement>('i').forEach((paper,i) => {
      paper.style.left = Math.random()*100 + '%';
      paper.style.background = colors[i % colors.length];
      const drift = Math.random()*150-75;
      const anim = paper.animate?.([
        {transform:'translateY(-16px) rotate(0deg)'},
        {transform:'translate('+drift+'px,105vh) rotate(880deg)'}
      ], {duration:2600+Math.random()*1400,delay:Math.random()*1200});
      if (anim) animations.push(anim);
    });
    return () => animations.forEach(a=>a.cancel());
  }, [motion]);
  return <>
    <div className="rp-win" data-renderer="react" ref={panel}>
      <span>🏆</span><strong>Барча машиналар бугунги тўловни амалга оширди!</strong>
      <div>{String(paid)} та машина · Бугунги тушум</div>
      <b>{String(income)} сўм</b>
      <button type="button">Ёпиш</button>
    </div>
    {motion === true && Array.from({length:96},(_,i)=><i key={i} aria-hidden="true"/>)}
  </>;
}
