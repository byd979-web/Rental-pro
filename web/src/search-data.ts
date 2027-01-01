// A8. Use the application's already scoped lists and existing money formatters.
type Item = { id?: string | number; void?: boolean };
type Contract = Item & { tenant?: string; phone?: string; property?: string };
type Property = Item & { name?: string; address?: string };
type Vehicle = Item & { name?: string; plate?: string };
type Driver = Item & { name?: string; phone?: string; passport?: string; license?: string };
type Operation = Item & {
  kind: string; type?: string; date: string; amount: number | string;
  note?: string; method?: string; contract?: string;
};
type Source = {
  contracts: () => readonly Contract[];
  properties: () => readonly Property[];
  vehicles: () => readonly Vehicle[];
  drivers: () => readonly Driver[];
  operations: () => readonly Operation[];
  propertyName: (id?: string) => string | undefined;
  tenant: (id?: string) => string | undefined;
  investor: (op: Operation) => string | undefined;
  formatAmount: (op: Operation) => string;
};
type LinkKind = 'contract' | 'property' | 'vehicle' | 'driver';
type Row = { id: string; title: string; info: string } & (
  { kind: LinkKind } | { kind: 'operation'; inc: boolean; amt: string; sub: string }
);
const str = (value: unknown) => String(value ?? '');
const info = (...fields: unknown[]) => fields.filter(Boolean).join(', ');

export function searchData(query: string, source: Source): {query: string; rows: Row[]} {
  const rows: Row[] = [];
  if (!query) return {query, rows};
  const needle = query.toLowerCase();
  const matches = (fields: unknown[]) => fields.join(' ').toLowerCase().includes(needle);
  function add<T extends Item>(kind: LinkKind, items: readonly T[], fields: (x: T) => unknown[],
    title: (x: T) => unknown, detail: (x: T) => unknown) {
    for (const x of items) {
      if (!x.void && matches(fields(x))) {
        rows.push({kind, id: str(x.id), title: str(title(x)), info: str(detail(x))});
      }
    }
  }
  add('contract', source.contracts(), c => [c.tenant, c.phone, source.propertyName(c.property)], c => c.tenant, c => c.phone);
  add('property', source.properties(), p => [p.name, p.address], p => p.name, p => p.address);
  add('vehicle', source.vehicles(), v => [v.name, v.plate], v => v.name, v => v.plate);
  add('driver', source.drivers(), d => [d.name, d.phone, d.passport, d.license], d => d.name, d => info(d.phone, d.passport));
  for (const op of source.operations()) {
    const tenant = source.tenant(op.contract);
    if (!matches([op.type, op.date, op.amount, op.note, tenant])) continue;
    const inc = op.kind === 'in';
    const amount = source.formatAmount(op);
    const parts = /^(.*?) <small class="usd">(.*)<\/small>$/.exec(amount);
    rows.push({kind: 'operation', id: str(op.id), title: str(op.type),
      info: info(op.date, tenant, source.investor(op), op.method, op.note),
      inc, amt: (inc ? '+' : '−') + (parts ? parts[1] + ' ' : amount), sub: parts ? parts[2] : ''});
  }
  return {query, rows};
}
