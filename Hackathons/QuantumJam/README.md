# ⚛️ QuantumJam 2026 – Curva de energía de H₄ con VQE

> **Hackathon de computación cuántica: VQE frente a CCSD y FCI, con una corrida en hardware real de IBM**
> 🇪🇸 [Español](#-español) | 🇬🇧 [English](#-english)

[![Curva de energía de H₄: VQE, CCSD y FCI](media/quantumjam-curva-energia.png)](media/quantumjam-demo.mp4)

🎬 **Demo (65 s):** [media/quantumjam-demo.mp4](media/quantumjam-demo.mp4) · 📊 **Página de resultados:** [results/index.html](results/index.html) · 📦 **Repo original:** [Santiago-Garrote/QJ](https://github.com/Santiago-Garrote/QJ)

---

## 🇪🇸 Español

### 📌 El desafío
Calcular con un algoritmo cuántico variacional (VQE) la energía de una cadena lineal de cuatro hidrógenos (H₄, base STO-3G, 8 qubits) mientras se separan los átomos, entre 0,6 y 3,0 Å, con barra de error ±σ en cada punto, y compararla con CCSD y con la energía exacta (FCI). Había que obtener R<sub>e</sub> y D<sub>e</sub> = E(3,0) − E(R<sub>e</sub>) y, desde 1,8 Å, **ganarle a CCSD contando la barra de error**: |E<sub>VQE</sub> − E<sub>FCI</sub>| + σ < |E<sub>CCSD</sub> − E<sub>FCI</sub>|. Meta máxima: precisión química (< 1,6 mHa). Al estirar la cadena el estado se vuelve multirreferencia y CCSD cae hasta 30,6 mHa por debajo de la exacta.

### 📈 Resultados
Una ejecución completa del notebook (SHOTS_SCALE = 1, semilla 2026), con todas las energías **medidas** con `SamplerV2` de `qiskit_aer`:

| | VQE | FCI (exacta) | CCSD |
|---|---|---|---|
| ¿Le gana a CCSD con σ, d ≥ 1,8 Å? | **7 de 7 puntos** (margen mínimo 6,96 mHa) | | |
| Precisión química, d ≥ 1,8 Å | **7 de 7** (12 de 19 en toda la curva) | | |
| Error máximo, d ≥ 1,8 Å | **1,31 mHa** a 1,8 Å (σ = 0,83) | 0 | 30,6 mHa a 2,6 Å |
| R<sub>e</sub> | 0,874 ± 0,077 Å | 0,885 ± 0,072 Å | 0,885 ± 0,072 Å |
| D<sub>e</sub> | 318,4 ± 18,7 mHa | 315,1 mHa | 292,1 mHa |
| Costo | 465 `cz` por circuito, 26,4 M shots | | |

**Hardware real (extra):** a d = 2,4 Å en `ibm_marrakesh` (IBM Heron r2), un circuito corto de 28 `cz` quedó a 382,2 ± 2,9 mHa de FCI (4 corridas); corrección de lectura + ZNE lo bajaron a 329,8 ± 5,3 mHa, recuperando el 54 % del aporte del ruido. Con el hardware de hoy no alcanza para ganarle a CCSD; el resultado del desafío es el de la simulación.

Fuentes: `results/run/` (notebook ejecutado y tablas exportadas), `docs/analysis/data/*.json`.

![Error frente a FCI por distancia](media/quantumjam-error-vs-fci.png)
![ibm_marrakesh frente a la simulación](media/quantumjam-ibm-marrakesh.png)

### 🧭 Cómo verlo y correrlo
- **Página de resultados:** abrí `results/index.html` en el navegador (funciona sin conexión).
- **Notebook:** `notebooks/h4_vqe.ipynb`, autocontenido. En Colab: *Ejecutar todas*. Local: `pip install -r requirements.txt jupyter` y `jupyter lab` (o `nix develop`). La corrida completa tarda unos 2,5–3 min.
- **Regenerar los datos de la página:** `results/tools/add_export.py` agrega al notebook una celda que exporta las tablas; después `python3 results/tools/build_data.py . <carpeta_de_la_corrida> results/data.js`.

### 🛠️ Stack
- **Python, Qiskit 2.5 y qiskit-aer 0.17:** ansatz 2-QUpCCGSD podado (19 excitaciones como rotaciones de Givens), medición por grupos QWC con reparto óptimo de shots.
- **PySCF 2.14:** referencias clásicas HF, CCSD y FCI, e integrales para el Hamiltoniano de Jordan-Wigner.
- **qiskit-ibm-runtime:** corrida y emulación de `ibm_marrakesh`, con mitigación (readout, ZNE).
- **Jupyter/Colab y Nix:** notebook reproducible; decisiones registradas como ADRs (`docs/adr/`).

### 👥 Equipo
Según el historial de git: [Santiago-Garrote](https://github.com/Santiago-Garrote) (dueño del repo), [Santino2005](https://github.com/Santino2005), [lruiz49](https://github.com/lruiz49) y [Feyannibelli](https://github.com/Feyannibelli).
**Aporte de Santino:** referencias clásicas (#1), modelo de ruido común `ruido.py` (#3), comparación de ansätze (#15), mitigación de errores (#13) y reducción de 8 a 5 qubits por simetrías Z₂ (#14).

---

## 🇬🇧 English

### 📌 The challenge
Use a variational quantum eigensolver (VQE) to compute the energy curve of a linear H₄ chain (STO-3G, 8 qubits) from 0.6 to 3.0 Å, with ±σ error bars, and compare it with CCSD and exact FCI. Report R<sub>e</sub> and D<sub>e</sub> = E(3.0) − E(R<sub>e</sub>), and from 1.8 Å on, **beat CCSD including the error bar**: |E<sub>VQE</sub> − E<sub>FCI</sub>| + σ < |E<sub>CCSD</sub> − E<sub>FCI</sub>|. Stretch goal: chemical accuracy (< 1.6 mHa). As the chain stretches the state becomes multireference and CCSD drops up to 30.6 mHa below the exact energy.

### 📈 Results
One full notebook run (SHOTS_SCALE = 1, seed 2026), every energy **measured** with `qiskit_aer`'s `SamplerV2`:
- **Beats CCSD in 7 of 7** stretched points (d ≥ 1.8 Å), smallest margin 6.96 mHa.
- **Chemical accuracy in 7 of 7** stretched points; max error 1.31 mHa at 1.8 Å (σ = 0.83 mHa), where CCSD is off by 9.1 mHa.
- **R<sub>e</sub> = 0.874 ± 0.077 Å** (FCI 0.885 ± 0.072). **D<sub>e</sub> = 318.4 ± 18.7 mHa** (FCI 315.1, CCSD 292.1).
- 465 `cz` per circuit, 26.4 M shots for 19 distances.
- **Real hardware (extra):** on `ibm_marrakesh` at 2.4 Å, a 28-`cz` circuit landed 382.2 ± 2.9 mHa from FCI; readout correction + ZNE brought it to 329.8 ± 5.3 mHa (54 % of the noise recovered). Today's hardware can't beat CCSD here; the challenge result is the simulated one.

### 🧭 How to view and run
- **Results page:** open `results/index.html` in a browser (works offline).
- **Notebook:** `notebooks/h4_vqe.ipynb` is self-contained. Colab: *Run all*. Locally: `pip install -r requirements.txt jupyter` then `jupyter lab`. A full run takes about 2.5–3 min.

### 🛠️ Stack
Python, Qiskit 2.5, qiskit-aer 0.17, PySCF 2.14, qiskit-ibm-runtime, Jupyter/Colab, Nix.

### 👥 Team
From git history: [Santiago-Garrote](https://github.com/Santiago-Garrote) (repo owner), [Santino2005](https://github.com/Santino2005), [lruiz49](https://github.com/lruiz49) and [Feyannibelli](https://github.com/Feyannibelli).
**Santino's part:** classical references (#1), the shared noise model `ruido.py` (#3), ansatz comparison (#15), error mitigation (#13) and 8-to-5-qubit Z₂ tapering (#14).

---

<sub>Snapshot of `Santiago-Garrote/QJ` at `main` (89a952d). The repo's original README is kept as [README-QJ.md](README-QJ.md).</sub>
