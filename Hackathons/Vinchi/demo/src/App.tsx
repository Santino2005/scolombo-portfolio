import { useMemo, useState } from "react";
import {
  APR,
  MERCHANTS,
  activeBalance,
  advanceDays,
  advanceYield,
  deposit,
  fmt,
  fmtDay,
  initialState,
  musdvBalance,
  pay,
  short,
  withdraw,
  type LedgerEntry,
  type Merchant,
  type Note,
  type State,
} from "./model";

type Tab = "resumen" | "depositar" | "pagar" | "retirar";

const TABS: { id: Tab; label: string }[] = [
  { id: "resumen", label: "Resumen" },
  { id: "depositar", label: "Depositar" },
  { id: "pagar", label: "Pagar" },
  { id: "retirar", label: "Retirar" },
];

const PROOF_STEPS = ["Armando la transacción sin firmar", "Firmando en Lace", "Generando la prueba ZK", "Enviando a Midnight"];
const STEP_MS = 650;

export default function App() {
  const [state, setState] = useState<State>(() => initialState());
  const [tab, setTab] = useState<Tab>("resumen");
  const [proving, setProving] = useState<number | null>(null);
  const [seenSeq, setSeenSeq] = useState(() => state.seq);
  const [flash, setFlash] = useState<string | null>(null);
  const busy = proving !== null;

  /** Runs an action behind the simulated proof steps, then applies it to a copy of the state. */
  function prove(apply: (s: State) => string | void) {
    if (busy) return;
    setSeenSeq(state.seq);
    setProving(0);
    PROOF_STEPS.forEach((_, i) => setTimeout(() => setProving(i), i * STEP_MS));
    setTimeout(() => {
      setState((prev) => {
        const next = structuredClone(prev);
        const msg = apply(next);
        setFlash(msg ?? null);
        return next;
      });
      setProving(null);
    }, PROOF_STEPS.length * STEP_MS);
  }

  function skip(days: number) {
    if (busy) return;
    setSeenSeq(state.seq);
    setState((prev) => {
      const next = structuredClone(prev);
      const matured = advanceDays(next, days);
      setFlash(matured.length > 0 ? `El keeper maduró ${matured.length === 1 ? `el lote #${matured[0].lot}` : `${matured.length} lotes`}: ahora rinde como mUSDv.` : `Pasaron ${days} días. Ningún lote vencía todavía.`);
      return next;
    });
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="wordmark">vinchi</span>
          <span className="tag">pagos privados con rendimiento adelantado, sobre Midnight</span>
        </div>
        <div className="clock">
          <span className="sim">Simulación: sin red ni billetera real</span>
          <span className="today" aria-live="polite">
            Hoy <strong>{fmtDay(state.day)}</strong>
          </span>
          <button className="ghost" onClick={() => skip(15)} disabled={busy}>
            Avanzar 15 días
          </button>
        </div>
      </header>

      <main className="split">
        <section className="mine" aria-labelledby="mine-t">
          <div className="pane-head">
            <h1 id="mine-t">Lo que ves vos</h1>
            <p>Tus notas se descifran solo en este navegador.</p>
          </div>

          <Balances state={state} />

          <nav className="tabs" aria-label="Acciones">
            {TABS.map((t) => (
              <button key={t.id} className={t.id === tab ? "tab on" : "tab"} aria-current={t.id === tab ? "page" : undefined} onClick={() => { setTab(t.id); setFlash(null); }}>
                {t.label}
              </button>
            ))}
          </nav>

          {flash && !busy ? <p className="flash" role="status">{flash}</p> : null}
          {busy ? <Proof step={proving ?? 0} /> : null}

          <div className="panel-body" hidden={busy}>
            {tab === "resumen" ? <Notes state={state} /> : null}
            {tab === "depositar" ? (
              <DepositForm
                usdc={state.usdc}
                onSubmit={(amount, days) =>
                  prove((s) => {
                    const n = deposit(s, amount, days);
                    setTab("resumen");
                    return `Lote #${n.lot}: recibiste ${fmt(n.amount)} lUSDv ahora, con ${fmt(n.advance)} de rendimiento adelantado.`;
                  })
                }
              />
            ) : null}
            {tab === "pagar" ? (
              <PayForm
                today={state.day}
                available={activeBalance(state)}
                notes={state.notes}
                onSubmit={(m, amount) =>
                  prove((s) => {
                    const r = pay(s, m, amount);
                    setTab("resumen");
                    const from = r.consumed.map((c) => `lote #${c.lot}`).join(" y ");
                    const change = r.change ? ` El cambio, ${fmt(r.change.amount)} lUSDv, sigue venciendo el ${fmtDay(r.change.maturesDay)}.` : "";
                    return `Pagaste ${fmt(amount)} lUSDv a ${m.domain} con el ${from}.${change} La red no sabe cuánto ni a quién.`;
                  })
                }
              />
            ) : null}
            {tab === "retirar" ? (
              <WithdrawForm
                available={musdvBalance(state)}
                onSubmit={(amount) =>
                  prove((s) => {
                    withdraw(s, amount);
                    return `Retiraste ${fmt(amount)} USDC.`;
                  })
                }
              />
            ) : null}
          </div>

          <Activity state={state} />
        </section>

        <Ledger state={state} seenSeq={seenSeq} />
      </main>
    </div>
  );
}

function Balances({ state }: { state: State }) {
  const active = activeBalance(state);
  const musdv = musdvBalance(state);
  return (
    <dl className="balances">
      <div className="big">
        <dt>Saldo privado</dt>
        <dd>
          {fmt(active)} <small>lUSDv</small>
        </dd>
      </div>
      <div>
        <dt>Rindiendo</dt>
        <dd>
          {fmt(musdv)} <small>mUSDv</small>
        </dd>
      </div>
      <div>
        <dt>En la billetera</dt>
        <dd>
          {fmt(state.usdc)} <small>USDC</small>
        </dd>
      </div>
    </dl>
  );
}

function Notes({ state }: { state: State }) {
  if (state.notes.length === 0) return <p className="empty">No tenés notas activas. Depositá USDC para crear un lote.</p>;
  return (
    <div>
      <h2 className="sub">Tus notas</h2>
      <ul className="notes">
        {state.notes.map((n) => (
          <NoteRow key={n.id} n={n} today={state.day} />
        ))}
      </ul>
    </div>
  );
}

function NoteRow({ n, today, used }: { n: Note; today: number; used?: number }) {
  const span = n.maturesDay - n.depositedDay;
  const done = Math.min(1, Math.max(0, (today - n.depositedDay) / span));
  return (
    <li className={used ? "note used" : "note"}>
      <div className="note-top">
        <span className="lot">Lote #{n.lot}</span>
        <span className="amt">
          {fmt(n.amount)} <small>lUSDv</small>
        </span>
      </div>
      <div className="bar" role="img" aria-label={`${Math.round(done * 100)} % del plazo`}>
        <span style={{ width: `${done * 100}%` }} />
      </div>
      <div className="note-meta">
        <span>
          {fmt(n.principal)} USDC + {fmt(n.advance)} adelantado
        </span>
        <span>vence {fmtDay(n.maturesDay)}</span>
      </div>
      {used ? <p className="used-line">Este pago usa {fmt(used)} de este lote</p> : null}
    </li>
  );
}

function DepositForm({ usdc, onSubmit }: { usdc: number; onSubmit: (amount: number, days: number) => void }) {
  const [amount, setAmount] = useState(1000);
  const [days, setDays] = useState(30);
  const adv = advanceYield(amount, days);
  const ok = amount > 0 && amount <= usdc;
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit(amount, days); }}>
      <label className="field">
        <span>Monto en USDC</span>
        <input type="number" min={1} step={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} name="amount" />
        <small>Tenés {fmt(usdc)} USDC.</small>
      </label>
      <fieldset className="field">
        <legend>Plazo</legend>
        <div className="seg">
          {[30, 60, 90].map((d) => (
            <label key={d} className={d === days ? "on" : ""}>
              <input type="radio" name="days" value={d} checked={d === days} onChange={() => setDays(d)} />
              {d} días
            </label>
          ))}
        </div>
      </fieldset>
      <div className="calc">
        <div>
          <span>Rendimiento adelantado</span>
          <strong>{fmt(adv)}</strong>
          <em>
            {fmt(amount)} × {APR * 100} % × {days} / 365
          </em>
        </div>
        <div>
          <span>Recibís hoy</span>
          <strong>{fmt(amount + adv)} lUSDv</strong>
          <em>el lote vence en {days} días</em>
        </div>
      </div>
      <button className="primary" disabled={!ok}>
        Depositar {fmt(amount)} USDC
      </button>
    </form>
  );
}

function PayForm({ today, available, notes, onSubmit }: { today: number; available: number; notes: Note[]; onSubmit: (m: Merchant, amount: number) => void }) {
  const [domain, setDomain] = useState(MERCHANTS[0].domain);
  const [amount, setAmount] = useState(200);
  const merchant = MERCHANTS.find((m) => m.domain === domain) ?? MERCHANTS[0];
  const ok = amount > 0 && amount <= available;
  const plan = useMemo(() => {
    let left = amount;
    return [...notes]
      .sort((a, b) => a.depositedDay - b.depositedDay || a.lot - b.lot)
      .map((n) => {
        const used = Math.max(0, Math.min(n.amount, left));
        left -= used;
        return { n, used };
      });
  }, [notes, amount]);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit(merchant, amount); }}>
      <fieldset className="field">
        <legend>Comercio</legend>
        <div className="merchants">
          {MERCHANTS.map((m) => (
            <label key={m.domain} className={m.domain === domain ? "on" : ""}>
              <input type="radio" name="merchant" value={m.domain} checked={m.domain === domain} onChange={() => setDomain(m.domain)} />
              <strong>{m.domain}</strong>
              <span>{m.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>Monto en lUSDv</span>
        <input type="number" min={1} step={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} name="pay-amount" />
        <small>Disponible: {fmt(available)} lUSDv.</small>
      </label>
      <div>
        <h2 className="sub">De qué lotes sale</h2>
        <p className="hint">Primero el lote más viejo. El cambio vuelve como una nota nueva con la misma fecha de vencimiento.</p>
        <ul className="notes compact">
          {plan.map(({ n, used }) => (
            <NoteRow key={n.id} n={n} today={today} used={used > 0 ? used : undefined} />
          ))}
        </ul>
      </div>
      <button className="primary" disabled={!ok}>
        Pagar {fmt(amount)} a {merchant.domain}
      </button>
    </form>
  );
}

function WithdrawForm({ available, onSubmit }: { available: number; onSubmit: (amount: number) => void }) {
  const [amount, setAmount] = useState(500);
  const ok = amount > 0 && amount <= available;
  if (available <= 0) return <p className="empty">Todavía no maduró ningún lote. Usá «Avanzar 15 días» para que el keeper lo convierta en mUSDv.</p>;
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (ok) onSubmit(amount); }}>
      <label className="field">
        <span>Monto a retirar</span>
        <input type="number" min={1} step={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} name="withdraw-amount" />
        <small>Rindiendo: {fmt(available)} mUSDv, que crece con el índice global.</small>
      </label>
      <button className="primary" disabled={!ok}>
        Retirar {fmt(amount)} USDC
      </button>
    </form>
  );
}

function Proof({ step }: { step: number }) {
  return (
    <ol className="proof" aria-live="polite">
      {PROOF_STEPS.map((s, i) => (
        <li key={s} className={i < step ? "done" : i === step ? "now" : ""}>
          {s}
        </li>
      ))}
    </ol>
  );
}

function Activity({ state }: { state: State }) {
  return (
    <div className="activity">
      <h2 className="sub">Movimientos</h2>
      <ul>
        {state.activity.slice(0, 5).map((a) => (
          <li key={a.seq}>
            <span className="when">{fmtDay(a.day)}</span>
            <span className="what">{a.text}</span>
            {a.amount ? <span className="how">{a.amount}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

const KIND: Record<LedgerEntry["kind"], string> = {
  proof: "prueba",
  commitment: "commitment",
  nullifier: "nullifier",
  root: "raíz Merkle",
  index: "keeper",
};

function Ledger({ state, seenSeq }: { state: State; seenSeq: number }) {
  return (
    <section className="chain" aria-labelledby="chain-t">
      <div className="pane-head">
        <h1 id="chain-t">Lo que ve la red</h1>
        <p>Ledger público de Midnight. Montos y destinatarios: cifrados.</p>
      </div>
      <dl className="root">
        <dt>Raíz del árbol de notas</dt>
        <dd>{short(state.root)}</dd>
      </dl>
      <ol className="ledger">
        {state.ledger.slice(0, 18).map((e) => (
          <li key={e.seq} className={`k-${e.kind}${e.seq > seenSeq ? " fresh" : ""}`}>
            <span className="kind">{KIND[e.kind]}</span>
            <span className="val">{e.kind === "proof" || e.kind === "index" ? e.value : short(e.value)}</span>
            <span className="meta">
              <span>tx {e.tx.slice(0, 10)}</span>
              <span>{fmtDay(e.day)}</span>
            </span>
            {e.kind === "commitment" ? (
              <span className="hidden-amt">
                <span>monto ▒▒▒▒</span>
                <span>dueño ▒▒▒▒</span>
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
