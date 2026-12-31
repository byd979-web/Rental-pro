// Бот синовлари учун: rp-bot нинг ёнидаги TypeScript модулларини (fwd.ts, _shared/drvtg.ts) манба ичига қўйиб беради.
// Синовлар index.ts ни битта файл қилиб компиляция қилади, шунинг учун нисбий импортлар шу ерда очилади.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const F = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'supabase', 'functions');
const body = (f) => fs.readFileSync(path.join(F, f), 'utf8').replace(/^export /gm, '');
export const inlineTs = (src) => src.replace(/^import \{[^}]*\} from "\.\/fwd\.ts";$/m, () => body('rp-bot/fwd.ts')).replace(/^import \{[^}]*\} from "\.\.\/_shared\/drvtg\.ts";$/m, () => body('_shared/drvtg.ts'));
