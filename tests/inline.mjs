// Бот синовлари учун: ботлар ёнидаги TypeScript модулларини (fwd.ts, manual.ts, inbox.ts, _shared/drvtg.ts) манба ичига қўйиб беради.
// Синовлар index.ts ни битта файл қилиб компиляция қилади, шунинг учун нисбий импортлар шу ерда очилади.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'supabase', 'functions');
const body = (f) => fs.readFileSync(path.join(F, f), 'utf8').replace(/^export /gm, '');
const file = { fwd: 'rp-bot/fwd.ts', manual: 'rp-bot/manual.ts', choices: 'rp-bot/choices.ts', notices: 'rp-bot/notices.ts', inbox: 'rp-hook2/inbox.ts' };
export const inlineTs = (src) => { let once = false, nm = false; return src.replace('"../_shared/docname.ts"','"../_shared/docname.js"').replace('"../_shared/actor.ts"', '"../_shared/actor.js"').replace('"../_shared/auditfmt.ts"', '"../_shared/auditfmt.js"').replace(/^import \{[^}]*\} from "\.\/(fwd|manual|inbox|choices|notices)\.ts";$/gm, (_m, n) => body(file[n])).replace(/^import \{[^}]*\} from "\.\.\/_shared\/drvtg\.ts";$/gm, () => once ? '' : (once = true, body('_shared/drvtg.ts'))).replace(/^import \{[^}]*\} from "\.\.\/_shared\/drvname\.ts";$/gm, () => nm ? '' : (nm = true, body('_shared/drvname.ts'))); };
