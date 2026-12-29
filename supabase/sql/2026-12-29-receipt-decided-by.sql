-- A6 (29.12, эга «Кичик йўл»): чекни ким тасдиқлагани ёки рад этгани. Фақат янги устун, мавжуд ёзувлар ўзгармайди.
alter table public.rp_receipts add column if not exists decided_by text;
