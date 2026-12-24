// preload: the server's clock is N days behind, N read from the file $CLOCK on every look
import { readFileSync } from 'node:fs';
const Real = Date;
const off = () => { try { return Number(readFileSync(process.env.CLOCK, 'utf8')) * 864e5 || 0; } catch { return 0; } };
globalThis.Date = class extends Real {
  constructor(...a) { super(...(a.length ? a : [Real.now() - off()])); }
  static now() { return Real.now() - off(); }
};
