"""Build results/data.js for the QuantumJam results page.

Every number comes from:
  - run/vqe_run_export.json: tables exported at the end of a full execution of notebooks/h4_vqe.ipynb
  - run/h4_vqe_executed.ipynb: saved output of that same execution (mitigation table, cell #13)
  - docs/analysis/data/*.json in the QJ repo (references, IBM hardware runs)
Usage: python3 build_data.py <qj_repo> <run_dir> <out_data_js>
"""
import json
import re
import sys

qj, run, out = sys.argv[1], sys.argv[2], sys.argv[3]
DATA = f"{qj}/docs/analysis/data"
exp = json.load(open(f"{run}/vqe_run_export.json"))
ref = {round(r["d"], 2): r for r in json.load(open(f"{DATA}/h4_reference.json"))}

# ---- per-point grid (resultados of section 5.1) ----
grid = []
for r in exp["resultados"]:
    d = round(r["d"], 2)
    # sanity: the notebook's references (PySCF 2.14) match the committed snapshot: FCI to 1e-11 Ha, CCSD to ~1e-6 Ha
    assert abs(ref[d]["fci"] - r["e_fci"]) < 1e-9 and abs(ref[d]["ccsd"] - r["e_ccsd"]) < 1e-5, d
    grid.append(dict(d=d, e_vqe=r["energy"], sigma=r["sigma"], sigma_mHa=r["sigma_mHa"], shots=r["shots"], cz=r["cz"],
                     e_fci=r["e_fci"], e_ccsd=r["e_ccsd"], e_hf=ref[d]["rhf"], err_vqe=r["err_vqe"], err_ccsd=r["err_ccsd"],
                     gana=r["gana_a_ccsd"]))

TH = 1.8
st = [g for g in grid if g["d"] >= TH - 1e-9]
worst = max(st, key=lambda g: g["err_vqe"])
margins = [(g["err_ccsd"] - (g["err_vqe"] + g["sigma_mHa"]), g["d"]) for g in st]
mm = min(margins)
stretched = dict(threshold=TH, n=len(st), beat=sum(bool(g["gana"]) for g in st), chem=sum(g["err_vqe"] < 1.6 for g in st),
                 chem_all=sum(g["err_vqe"] < 1.6 for g in grid), max_err=worst["err_vqe"], max_err_d=worst["d"],
                 sigma_at_max=worst["sigma_mHa"], ccsd_at_max=worst["err_ccsd"], min_margin=mm[0], min_margin_d=mm[1],
                 max_temple_window_mHa=max(c["ventana_mHa"] for c in exp["cmp"]),
                 max_s2=max(abs(c["S2"]) for c in exp["cmp"]))

RED = []
for r in exp["RED"]:
    row = {k: r[k] for k in ("metodo", "R_e_A", "R_e_tot", "D_e_mHa", "D_e_tot")}
    if r["metodo"] == "VQE":  # E(R_e) = E(3.0) - D_e, the same relation section 5.3 uses
        row["E_Re"] = grid[-1]["e_vqe"] - r["D_e_mHa"] / 1e3
    RED.append(row)

run_info = dict(label="ejecución completa local del 27/11/2026 con SHOTS_SCALE = 1, semilla 2026, qiskit 2.5.2, qiskit-aer 0.17.2 y pyscf 2.14.0",
                cz=exp["CZ_ANSATZ"], total_shots=sum(g["shots"] for g in grid), shots_stretched=sum(g["shots"] for g in st))

# ---- IBM hardware (all from docs/analysis/data) ----
rep = json.load(open(f"{DATA}/ibm_repeats_marrakesh_2.4A.json"))
mit = json.load(open(f"{DATA}/ibm_mitigation_marrakesh_2.4A.json"))
emu = json.load(open(f"{DATA}/ibm_mitigation_emulated_marrakesh_2.4A.json"))
hwj = json.load(open(f"{DATA}/ibm_hardware_marrakesh_2.4A.json"))
scan = json.load(open(f"{DATA}/ibm_scan_marrakesh_2.4A.json"))
efci, ehf = rep["e_fci"], rep["e_hf"]
assert abs(efci - ref[2.4]["fci"]) < 1e-9
mha = lambda e: (e - efci) * 1e3
p = lambda pair: [mha(pair[0]), pair[1] * 1e3]
g24 = next(g for g in grid if g["d"] == 2.4)
hw = dict(
    hf=mha(ehf), noiseless=mha(hwj["e_short_noiseless"]), hw_single=[mha(hwj["energy"]), hwj["sigma"] * 1e3],
    hw_raw=p(mit["raw_x1"]), hw_ro=p(mit["ro_x1"]), hw_mit=p(mit["zne_readout"]), emu_raw=p(emu["raw_x1"]), emu_mit=p(emu["zne_readout"]),
    hw_mean=[rep["hw_summary"]["err_vs_fci_mHa"], rep["hw_summary"]["sigma_mean"] * 1e3], emu_mean=[rep["emu_summary"]["err_vs_fci_mHa"], rep["emu_summary"]["sigma_mean"] * 1e3],
    spread=rep["hw_summary"]["spread_mHa"], chi2=rep["hw_summary"]["chi2"], dof=rep["hw_summary"]["dof"],
    jobs=mit["jobs_x1"] + [mit["job_x3_and_cal"]], cz=hwj["cz_ansatz_logical"], groups=hwj["n_groups"], shots_per_group=hwj["shots_per_group"],
)
hw["rows"] = [
    dict(group="Equipo real, ibm_marrakesh", label="Sin mitigar, promedio de 4 corridas", err=hw["hw_raw"][0], sigma=hw["hw_raw"][1], color="--hw",
         note=f"4 jobs, dispersión entre corridas {hw['spread']:.1f} mHa (χ² = {hw['chi2']:.1f} con {hw['dof']} gl)".replace(".", ",")),
    dict(group="Equipo real, ibm_marrakesh", label="Con corrección de lectura", err=hw["hw_ro"][0], sigma=hw["hw_ro"][1], color="--hw",
         note="Calibración todo-0 / todo-1 por qubit físico"),
    dict(group="Equipo real, ibm_marrakesh", label="Lectura + extrapolación a ruido cero", err=hw["hw_mit"][0], sigma=hw["hw_mit"][1], color="--hw",
         note="ZNE con cz plegadas ×3: E(0) = 1,5·E(1) − 0,5·E(3)"),
    dict(group="Emulación con la calibración del equipo", label="Sin mitigar", err=hw["emu_raw"][0], sigma=hw["emu_raw"][1], color="--vqe",
         note="AerSimulator.from_backend(ibm_marrakesh)"),
    dict(group="Emulación con la calibración del equipo", label="Lectura + extrapolación a ruido cero", err=hw["emu_mit"][0], sigma=hw["emu_mit"][1], color="--vqe", note=None),
    dict(group="Sin ruido", label=f"Mismo circuito corto (2 operadores, {hw['cz']} cz)", err=hw["noiseless"], sigma=None, color="--vqe",
         note="El piso del circuito corto: ningún ruido lo baja de acá"),
    dict(group="Sin ruido", label=f"VQE completo del desafío ({run_info['cz']} cz)", err=g24["err_vqe"], sigma=g24["sigma_mHa"], color="--vqe",
         note="Simulador qiskit_aer, SamplerV2"),
    dict(group="Referencias clásicas", label="Hartree-Fock (sin correlación)", err=hw["hf"], sigma=None, color="--fci", note=None),
    dict(group="Referencias clásicas", label="CCSD", err=g24["err_ccsd"], sigma=None, color="--ccsd", note="Por debajo de la exacta"),
]

# ---- simulated mitigation at 1.8 Å (Santino's extra #13): parsed from the saved output of that same execution ----
nb = json.load(open(f"{run}/h4_vqe_executed.ipynb"))
mit_txt = None
for c in nb["cells"]:
    for o in c.get("outputs", []):
        t = "".join(o.get("text", ""))
        if "Post-selección y ZNE (ruido.py)" in t:
            mit_txt = t
assert mit_txt, "mitigation output not found"
want = [("sin mitigar", "Sin mitigar", "1×"), ("post-selección", "Post-selección por simetría", "1×"),
        ("ZNE lineal + PS", "ZNE lineal + post-selección", "3×"), ("ZNE Richardson + PS", "ZNE Richardson + post-selección", "3×"),
        ("ZNE exponencial + PS", "ZNE exponencial + post-selección", "3×")]
mit_sim = []
for key, label, cost in want:
    m = re.search(r"ansatz completo \(#4\)\s+465\s+1\.8\s+" + re.escape(key) + r"\s+([-\d.]+)\s+([-\d.]+)", mit_txt)
    assert m, key
    mit_sim.append(dict(label=label, err=float(m.group(1)), sigma=float(m.group(2)), cost=cost))

decisions = [
    ["Un ansatz a medida: 2-QUpCCGSD podado", "19 excitaciones de qubit como rotaciones de Givens, 465 cz. Llega a FCI en toda la grilla y conserva N y S<sub>z</sub>. UCCSD, el candidato obvio, se traba en 3,3 mHa a 1,8 Å por la misma razón que CCSD."],
    ["Energías medidas, nunca leídas", "Todas las energías salen de <code>SamplerV2</code> contando bitstrings. <code>EstimatorV2</code> de qiskit-aer no muestrea: devuelve el valor exacto con ruido gaussiano opcional, así que quedó solo como control."],
    ["Los shots van donde se juzga", "Piloto de 500 shots por grupo QWC y reparto óptimo N<sub>g</sub> ∝ √Var<sub>g</sub>. σ objetivo de 0,8 mHa desde 1,8 Å y 3 mHa en el resto."],
    ["Vigilar al triplete", "Al estirar, el primer excitado es un triplete a 0,46 mHa del fundamental (3,0 Å): la energía sola no lo delata. Se minimiza E + 0,05·⟨S²⟩ y se reporta ⟨S²⟩ en cada punto."],
    ["Confiabilidad sin mirar la respuesta", "⟨N⟩, ⟨S<sub>z</sub>⟩, ⟨S²⟩ y la cota de Temple encierran la energía exacta en una ventana de " +
     f"{stretched['max_temple_window_mHa']:.2f}".replace(".", ",") + " mHa bajo el VQE en la zona estirada, sin usar FCI."],
    ["Emular antes de gastar QPU", "El tamaño del circuito para ibm_marrakesh se eligió emulando la calibración del equipo: con más operadores, el ruido de las cz extra pesa más de lo que gana el ansatz."],
]
failures = [
    ["<code>A.compose(B)</code> no es A·B", "En Qiskit es B·A: daba un Hamiltoniano con partículas y huecos intercambiados y el mismo espectro, así que la prueba contra FCI pasaba igual. Solo la prueba de Hartree-Fock lo detectó."],
    ["Ansatz hardware-efficient", "Barato (28 a 56 cz), pero optimizando la energía queda a 23–44 mHa de FCI a 1,8 Å y con ⟨S²⟩ ≈ 2. Puede representar el estado; el problema es el paisaje de optimización."],
    ["QEB-ADAPT-VQE", "Era la recomendación del análisis previo. Llega a FCI, pero pide 461 a 573 cz en línea y un circuito distinto por distancia."],
    ["Un PUB por grupo de medición", "<code>SamplerV2</code> de Aer corre los PUBs con distinto número de shots con la misma semilla: los grupos salían correlacionados y la dispersión real era ≈ 1,3–1,4 σ. Se pasó a un PUB con un binding por grupo."],
    ["Arrancar desde Hartree-Fock", "Desde θ = 0 el optimizador queda a 150–290 mHa en la zona estirada. Hizo falta warm start en las dos direcciones y rondas de pulido."],
    ["El circuito completo con ruido", "Con 0,1 % de error por cz queda a 260–510 mHa de FCI, y ninguna mitigación lo acerca a CCSD. El resultado del desafío vale sin ruido."],
]
team = [
    ["Santiago-Garrote", "Dueño del repositorio. Enunciado y esqueleto del notebook, ansatz (#4), optimización de parámetros (#5), introducción, resultados clave y sección 7 (#9), extras de SQD (#16) y geometría cuadrada (#17)."],
    ["Santino2005", "Referencias clásicas HF, CCSD y FCI (#1), modelo de ruido común <code>ruido.py</code> (#3), comparación de ansätze (#15), mitigación de errores (#13) y reducción de 8 a 5 qubits por simetrías (#14)."],
    ["lruiz49", "Datos de referencia y revisión de literatura, medición con SamplerV2 y resultados (#6, #7), extras de ruido y esquemas de medición (#11, #12, #19) y la corrida en ibm_marrakesh (#22)."],
    ["Feyannibelli", "Hamiltoniano de qubits por Jordan-Wigner validado contra FCI (#2) y argumento de confiabilidad en la zona estirada (#8)."],
]

data = dict(run=run_info, grid=grid, stretched=stretched, RED=RED, hw=hw, scan=scan["rows"], mit_sim=mit_sim,
            decisions=decisions, failures=failures, team=team)
with open(out, "w") as f:
    f.write("/* Generated by build_data.py from the QJ repo data files and an executed run of notebooks/h4_vqe.ipynb. Do not edit by hand. */\n")
    f.write("window.QJ = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
print(json.dumps(dict(stretched=stretched, RED=RED, run=run_info, hw_rows=[(r["label"], round(r["err"], 2), r["sigma"] and round(r["sigma"], 2)) for r in hw["rows"]], mit=mit_sim), ensure_ascii=False, indent=1))
