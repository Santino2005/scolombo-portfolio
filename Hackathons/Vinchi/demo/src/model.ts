/**
 * Simulated state of a Vinchi wallet: no Midnight node, no Lace wallet, no real proofs.
 * The rules follow the protocol's docs (docs/flujo_de_fondos.md, docs/flujo_zk.md):
 * - deposit: lUSDv minted = amount + amount × APR × days / 365, one note (lot) per deposit;
 * - pay: lots are consumed first-in first-out and the change keeps the lot's maturity date;
 * - at maturity the keeper snapshots the yield index and the lot turns into rebasing mUSDv;
 * - the ledger only ever sees commitments, nullifiers, the Merkle root and the index.
 */

export const APR = 0.12;
export const START = new Date(2026, 10, 27); // 27 nov 2026

export type NoteStatus = "activa" | "madura";

export interface Note {
  id: string;
  lot: number;
  principal: number;
  advance: number;
  amount: number; // lUSDv still in the note
  depositedDay: number;
  maturesDay: number;
  commitment: string;
  status: NoteStatus;
}

export type LedgerKind = "commitment" | "nullifier" | "root" | "index" | "proof";

export interface LedgerEntry {
  seq: number;
  day: number;
  kind: LedgerKind;
  value: string;
  tx: string;
}

export interface Activity {
  seq: number;
  day: number;
  text: string;
  amount?: string;
}

export interface Merchant {
  domain: string;
  name: string;
}

export const MERCHANTS: Merchant[] = [
  { domain: "cafe.midnight", name: "Café Midnight" },
  { domain: "libreria.midnight", name: "Librería del Puerto" },
  { domain: "cowork.midnight", name: "Cowork Palermo" },
];

export interface State {
  day: number;
  usdc: number;
  notes: Note[];
  musdvShares: number;
  index: number;
  nextLot: number;
  seq: number;
  root: string;
  ledger: LedgerEntry[];
  activity: Activity[];
}

/** Deterministic 64-bit FNV-1a, shown as a hex "hash". Not cryptography: a stand-in that looks the part. */
export function fakeHash(input: string): string {
  let h1 = 0xcbf29ce4 >>> 0;
  let h2 = 0x84222325 >>> 0;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x01000193) >>> 0;
  }
  const hex = (n: number) => n.toString(16).padStart(8, "0");
  return `0x${hex(h1)}${hex(h2)}${hex(Math.imul(h1, 31) >>> 0)}${hex((h2 ^ h1) >>> 0)}`;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function advanceYield(amount: number, days: number): number {
  return round2((amount * APR * days) / 365);
}

export function dateOf(day: number): Date {
  const d = new Date(START);
  d.setDate(d.getDate() + day);
  return d;
}

function push(s: State, day: number, kind: LedgerKind, value: string, tx: string): void {
  s.seq += 1;
  s.ledger = [{ seq: s.seq, day, kind, value, tx }, ...s.ledger];
}

function log(s: State, text: string, amount?: string): void {
  s.seq += 1;
  s.activity = [{ seq: s.seq, day: s.day, text, amount }, ...s.activity];
}

function newRoot(s: State, tx: string): void {
  s.root = fakeHash(`${s.root}:${tx}`);
  push(s, s.day, "root", s.root, tx);
}

function makeNote(s: State, lot: number, principal: number, advance: number, amount: number, depositedDay: number, maturesDay: number): Note {
  const commitment = fakeHash(`note:${lot}:${amount}:${maturesDay}:${s.seq}`);
  return { id: `${lot}-${s.seq}`, lot, principal, advance, amount, depositedDay, maturesDay, commitment, status: "activa" };
}

export function activeBalance(s: State): number {
  return round2(s.notes.filter((n) => n.status === "activa").reduce((a, n) => a + n.amount, 0));
}

export function musdvBalance(s: State): number {
  return round2(s.musdvShares * s.index);
}

export function initialState(): State {
  const s: State = { day: 0, usdc: 5000, notes: [], musdvShares: 0, index: 1, nextLot: 1, seq: 0, root: fakeHash("genesis"), ledger: [], activity: [] };
  // Two deposits made before the demo starts.
  s.day = -20;
  deposit(s, 1500, 30);
  s.day = -5;
  deposit(s, 800, 60);
  s.day = 0;
  s.activity = [];
  log(s, "Billetera conectada (Lace simulada)");
  return s;
}

export function deposit(s: State, amount: number, days: number): Note {
  const lot = s.nextLot++;
  const adv = advanceYield(amount, days);
  const note = makeNote(s, lot, amount, adv, round2(amount + adv), s.day, s.day + days);
  s.usdc = round2(s.usdc - amount);
  s.notes = [...s.notes, note];
  const tx = fakeHash(`deposit:${lot}:${s.seq}`).slice(0, 18);
  push(s, s.day, "proof", "Vault.deposit: prueba verificada", tx);
  push(s, s.day, "commitment", note.commitment, tx);
  newRoot(s, tx);
  log(s, `Depósito: lote #${lot} a ${days} días`, `+${fmt(note.amount)} lUSDv`);
  return note;
}

export interface PayResult {
  consumed: { lot: number; used: number }[];
  change?: Note;
  paid: number;
}

export function pay(s: State, merchant: Merchant, amount: number): PayResult {
  let left = round2(amount);
  const consumed: PayResult["consumed"] = [];
  let change: Note | undefined;
  const tx = fakeHash(`pay:${merchant.domain}:${amount}:${s.seq}`).slice(0, 18);
  push(s, s.day, "proof", "PrivateTransfer: prueba verificada", tx);
  const fifo = s.notes.filter((n) => n.status === "activa").sort((a, b) => a.depositedDay - b.depositedDay || a.lot - b.lot);
  const kept: Note[] = s.notes.filter((n) => n.status !== "activa");
  for (const n of fifo) {
    if (left <= 0) {
      kept.push(n);
      continue;
    }
    const used = round2(Math.min(n.amount, left));
    left = round2(left - used);
    consumed.push({ lot: n.lot, used });
    push(s, s.day, "nullifier", fakeHash(`nullifier:${n.commitment}`), tx);
    const rest = round2(n.amount - used);
    if (rest > 0) {
      change = makeNote(s, n.lot, n.principal, n.advance, rest, n.depositedDay, n.maturesDay);
      kept.push(change);
      push(s, s.day, "commitment", change.commitment, tx);
    }
  }
  // The merchant's sub-lot is a new commitment too; its amount and owner stay encrypted.
  push(s, s.day, "commitment", fakeHash(`merchant:${merchant.domain}:${s.seq}`), tx);
  s.notes = kept.sort((a, b) => a.lot - b.lot);
  newRoot(s, tx);
  log(s, `Pago privado a ${merchant.domain}`, `−${fmt(amount)} lUSDv`);
  return { consumed, change, paid: amount };
}

/** Moves the clock; the keeper snapshots the index and matured lots become mUSDv. */
export function advanceDays(s: State, days: number): Note[] {
  const from = s.day;
  s.day += days;
  // mUSDv rebases with the index; it grows at the protocol's APR.
  s.index = s.index * (1 + (APR * days) / 365);
  const matured = s.notes.filter((n) => n.status === "activa" && n.maturesDay <= s.day);
  const tx = fakeHash(`keeper:${from}:${s.day}`).slice(0, 18);
  push(s, s.day, "index", `índice global ${s.index.toFixed(6)}`, tx);
  for (const n of matured) {
    n.status = "madura";
    s.musdvShares += n.amount / s.index;
    push(s, s.day, "nullifier", fakeHash(`mature:${n.commitment}`), tx);
  }
  s.notes = s.notes.filter((n) => n.status === "activa");
  if (matured.length > 0) {
    newRoot(s, tx);
    log(s, `Keeper: ${matured.length === 1 ? `maduró el lote #${matured[0].lot}` : `maduraron ${matured.length} lotes`}, pasa a mUSDv`, `+${fmt(matured.reduce((a, n) => a + n.amount, 0))} mUSDv`);
  } else {
    log(s, `Pasaron ${days} días`);
  }
  return matured;
}

export function withdraw(s: State, amount: number): void {
  const a = Math.min(round2(amount), musdvBalance(s));
  s.musdvShares = Math.max(0, s.musdvShares - a / s.index);
  s.usdc = round2(s.usdc + a);
  const tx = fakeHash(`redeem:${a}:${s.seq}`).slice(0, 18);
  push(s, s.day, "proof", "Vault.redeem: prueba verificada", tx);
  push(s, s.day, "nullifier", fakeHash(`redeem:${s.seq}`), tx);
  newRoot(s, tx);
  log(s, "Retiro de mUSDv a USDC", `+${fmt(a)} USDC`);
}

const nf = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt = (n: number) => nf.format(n);
const df = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short" });
export const fmtDay = (day: number) => df.format(dateOf(day)).replace(".", "");
export const short = (h: string) => `${h.slice(0, 10)}…${h.slice(-6)}`;
