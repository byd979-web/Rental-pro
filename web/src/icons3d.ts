// 29-иш (31.12, эга: «Hamma ikonkalarini 3D … premium»): ҳайдовчи карточкасидаги 3D белгилар.
// Расмлар e3d/*.webp: Microsoft Fluent Emoji (MIT, бепул). Эски код (e3dDom) матндаги белгини топиб, шу ерга беради.
// Расм юкланмаса (интернет йўқ) аввалги чизиқли белги чиқади.

// Чизиқли нусхаси йўқ, фақат 3D расми бор белгилар
export const icons = new Set(['1f5c2', '1faaa', '1f4d8', '2139', '2708']);

export function icon(box: HTMLElement, code: string, fallback: () => void): boolean {
  const img = new Image();
  img.alt = '';
  img.decoding = 'sync';
  img.draggable = false;
  img.onerror = () => {
    img.remove();
    box.classList.remove('i3');
    fallback();
    // Чизиқлиси ҳам бўлмаса, телефоннинг ўз белгиси кўринади
    if (!box.querySelector('svg')) box.classList.add('e3-t');
  };
  img.src = 'e3d/' + code + '.webp';
  box.classList.add('i3');
  box.appendChild(img);
  return true;
}
