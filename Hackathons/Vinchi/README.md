# Vinchi – Pagos privados con rendimiento adelantado sobre Midnight

> **Midnight Hackathon 2026 · MVP**
> 🇪🇸 [Español](#-español) | 🇬🇧 [English](#-english)

[![Demo de Vinchi](./media/vinchi-paid.webp)](./media/vinchi-demo.mp4)

▶️ [Ver el video de la demo](./media/vinchi-demo.mp4) (40 s, simulación)

---

## 🇪🇸 Español

### Qué es
Vinchi es un protocolo de **factoring privado de rendimiento futuro** sobre **Midnight Network**. Depositás USDC a un plazo y recibís **en el momento** lUSDv por el capital más el rendimiento adelantado (`monto × APR × días / 365`, con APR de 12 %). Con ese saldo pagás en comercios `.midnight` de forma privada; cuando el lote vence, un keeper lo convierte en mUSDv, que sigue rindiendo con un índice global, y después lo retirás.

La privacidad está en el modelo de ejecución: Midnight usa **notas** (como Zcash), y un lote es una nota. La red solo ve commitments, nullifiers y la raíz del árbol de notas; los montos y los destinatarios viajan cifrados.

### Qué hay en esta carpeta
| Carpeta | Qué es | Origen |
| --- | --- | --- |
| [`demo/`](./demo) | Demo web con **datos simulados**: billetera, depósito, pago privado con consumo FIFO de lotes, vencimiento y retiro, con el ledger público al lado | Hecha para el portfolio |
| [`spec/`](./spec) | Arquitectura nativa en Midnight, flujos de fondos y ZK, threat model, contratos Compact, SDK, keeper y worker | [ianespinillo/vinchi](https://github.com/ianespinillo/vinchi) |
| [`dapp/`](./dapp) | dApp con Vite + React, conexión con Lace, depósito real en `VinchiNotes` contra una devnet local de Midnight | [carBoggio/vinchi](https://github.com/carBoggio/vinchi) (rama `front_v1`) |

En `dapp/` quedaron afuera las prover keys (`*.prover`, ~10 MB cada una; se regeneran compilando los contratos) y el `.env.local` generado por el deploy.

### Correr la demo
```bash
cd demo
npm install
npm run dev
```
No necesita nodo de Midnight ni Lace: el estado es determinista y en memoria, y las "pruebas" y hashes son simulados. La pantalla está partida en **lo que ves vos** (tus notas descifradas) y **lo que ve la red** (commitments, nullifiers, raíz Merkle e índice del keeper).

| Pagar a un comercio | Después del pago |
| --- | --- |
| ![Pagar](./media/vinchi-pay.webp) | ![Pago hecho](./media/vinchi-paid.webp) |
| **Depósito con rendimiento adelantado** | **Vencimiento y retiro** |
| ![Depósito](./media/vinchi-deposit.webp) | ![Retiro](./media/vinchi-withdraw.webp) |

### Equipo
[@Santino2005](https://github.com/Santino2005), [@ianespinillo](https://github.com/ianespinillo) y [@carBoggio](https://github.com/carBoggio). Mi parte: la especificación nativa en Midnight y el frontend de la dApp, y la demo simulada de esta carpeta.

### Stack
Midnight Compact (contratos ZK), TypeScript, React, Vite, Lace (dApp connector), Node.js (keeper y worker), Docker.

---

## 🇬🇧 English

### What it is
Vinchi is a **private future-yield factoring** protocol on **Midnight Network**. You deposit USDC for a term and get lUSDv **right away** for the principal plus the advanced yield (`amount × APR × days / 365`, 12% APR). You pay `.midnight` merchants privately with it; when the lot matures a keeper turns it into mUSDv, which keeps earning through a global index, and then you withdraw.

Privacy lives in the execution model: Midnight uses **notes** (like Zcash), and a lot is a note. The network only sees commitments, nullifiers and the note tree's root; amounts and recipients stay encrypted.

### What's in this folder
- `demo/`: a web demo on **simulated data** (wallet, deposit, private payment with FIFO lot consumption, maturity and withdrawal, with the public ledger beside it). Run it with `npm install && npm run dev`.
- `spec/`: the Midnight-native architecture, fund and ZK flows, threat model, Compact contracts, SDK, keeper and worker.
- `dapp/`: the Vite + React dApp with Lace and a real deposit into `VinchiNotes` on a local Midnight devnet (prover keys and the generated `.env.local` left out).

### Team
@Santino2005, @ianespinillo and @carBoggio.
