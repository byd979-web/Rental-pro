// Ҳайдовчи карточкасида офлайн ишлайдиган 3D SVG белгилар. Ҳажм, ранг ва юмалоқ фон машина макети каби.
export const icons = new Set(['1f5c2', '1faaa', '1f4d8', '2139', '2708', '1f3e0']);
const paths: Record<string, string> = {
  '1f4b5': 'M4 7h16v11H4zM4 11h16M8 15h3',
  '1f4b0': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-11v3m0 8v3',
  '1f4de': 'M7 3l3 4-3 3c2 4 3 5 7 7l3-3 4 3-1 4C10 22 2 13 3 4z',
  '2708': 'M2 11l20-8-5 18-5-6-4 3 1-6zM9 12l10-6',
  '1faaa': 'M3 5h18v14H3zM6 9h4v4H6zM13 9h5m-5 4h5m-12 3h12',
  '1f4d8': 'M5 3h14v18H5zM9 3v18M12 8h4m-4 4h4',
  '1f5c2': 'M3 7h7l2 2h9v11H3zM3 7V4h8l2 3h7v2',
  '1f4dd': 'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4',
  '1f697': 'M3 17V9l3-5h12l3 5v8zM3 10h18M6 14h2m8 0h2M5 17v3m14-3v3',
  '26d4': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M6 12h12',
  '2139': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 10v7m0-10h.01',
  '2705': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M7 12l3 3 7-7',
  '1f3e0': 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-7h4v7',
  '1f4dc': 'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',
  '270f':'M4 16 16 4l4 4L8 20H4zM14 6l4 4',
};
const palettes: Record<string, [string,string]> = {
 '1f4b5':['#5fe3ae','#078f66'],'1f4b0':['#ffe296','#bd8a21'],'2708':['#91c6ff','#2873c3'],'1f4de':['#7ce4de','#159d9a'],'1faaa':['#8fa6cc','#3e597c'],'1f4d8':['#c2a9ff','#7751c3'],'1f5c2':['#c2a9ff','#7751c3'],'1f697':['#91c6ff','#2873c3'],'1f4dd':['#ffc680','#d87b29'],'26d4':['#ff9da9','#d64a63'],'2139':['#91c6ff','#2873c3'],'2705':['#5fe3ae','#078f66'],'1f3e0':['#7ce4de','#159d9a']
};
export function icon(box: HTMLElement, code: string, fallback: () => void): boolean {
 const [bright,color]=palettes[code] || ['#91c6ff','#2873c3'];
 box.style.setProperty('--ib',bright);box.style.setProperty('--ic',color);
 box.classList.add('i3','rp-i3');
 if(paths[code]){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[code]);svg.appendChild(p);box.appendChild(svg);
 }else fallback();
 if(!box.querySelector('svg')){box.classList.remove('i3','rp-i3');return false;}
 return true;
}
