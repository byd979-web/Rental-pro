import {describe,it,expect} from 'vitest';
import {fineDraftPatch} from './fine-draft';
describe('unsaved fine payment input',()=>{
 it('preserves manual amount, date, expense selection independently',()=>{
  const start={amount:'234567',date:'2026-12-27',exp:false};
  const end=fineDraftPatch(start,'date','2026-12-28');
  expect(end).toEqual({...start,date:'2026-12-28'});expect(start.date).toBe('2026-12-27');
 });
 it('keeps empty values for validation and never persists arbitrary fields',()=>{
  expect(fineDraftPatch(undefined,'date','')).toEqual({date:''});
  expect(fineDraftPatch(undefined,'paid',true)).toEqual({});
 });
});
