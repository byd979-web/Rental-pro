import {describe,it,expect} from 'vitest';
import {fineLaw} from './fine-law';
describe('LexUZ fine article display',()=>{
 const date='2026-12-30';
 for(const place of ['MJtK 1284-модда 1-қисм','МЖтК 128⁴-модда 1-қисм','128-4 moddasi 1-qism','128 4-modda 1-qism'])it(place,()=>expect(fineLaw({place,date})?.label).toBe('Тўхташ чизиғини босиш'));
 it('stops confusing red light with stop line',()=>expect(fineLaw({place:'MJtK 128⁴-модда 2-қисм',vtype:'йўл чизиғи',date})?.label).toBe('Қизил чироқ / тақиқловчи сигнал'));
 it('125 part 1 and 128-1 are distinct',()=>{expect(fineLaw({place:'125-modda 1-qism',date})?.label).toContain('камари');expect(fineLaw({place:'1281-modda',date})?.label).toContain('телефон')});
 it('128 without subclass is broad',()=>expect(fineLaw({place:'128-modda 4-qism',date})?.label).toContain('Йўл белгилари'));
 it('multi-digit superscript',()=>expect(fineLaw({place:'128¹⁰-модда',date})?.label).toBe('Йўл безорилиги'));
 it('unknown and multiple codes fail closed',()=>{expect(fineLaw({place:'999-modda',date})?.known).toBe(false);expect(fineLaw({place:'1284-modda 1-qism',reason:'1284-modda 2-qism',date})?.known).toBe(false)});
 it('never guesses bare numbers or unrelated records',()=>expect(fineLaw({place:'Toshkent 1284',date})).toBeNull());
 it('old or missing date cannot be assigned a precise 128-4 part label',()=>expect(fineLaw({place:'1284-modda 1-qism',date:'2024-01-01'})?.label).toContain('текширинг'));
 it('new year does not remove existing known article',()=>expect(fineLaw({place:'1284-modda 2-qism',date:'2027-01-01'})?.label).toContain('Қизил чироқ'));
 it('removed 128-4 parts require checking',()=>expect(fineLaw({place:'1284-modda 3-qism',date})?.known).toBe(false));
 it('oncoming lane and emergency vehicle',()=>{expect(fineLaw({place:'1285-modda 1-qism',date})?.label).toContain('Тезкор');expect(fineLaw({place:'1285-modda 2-qism',date})?.label).toContain('Қарама-қарши')});
 it('read only',()=>{const a={place:'1283-modda 1-qism',date,amount:123};const s=JSON.stringify(a);fineLaw(a);expect(JSON.stringify(a)).toBe(s)});
});
