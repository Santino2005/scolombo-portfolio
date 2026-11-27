import json, sys
nb = json.load(open(sys.argv[1]))
src = r'''
# --- export for the portfolio results page (added outside the repo; not part of QJ) ---
import json as _json, numpy as _np, pandas as _pd
def _clean(o):
    if isinstance(o, _pd.DataFrame):
        return [_clean(r) for r in o.to_dict(orient="records")]
    if isinstance(o, dict):
        return {str(k): _clean(v) for k, v in o.items()}
    if isinstance(o, (list, tuple)):
        return [_clean(v) for v in o]
    if isinstance(o, _np.integer):
        return int(o)
    if isinstance(o, (_np.bool_, bool)):
        return bool(o)
    if isinstance(o, (_np.floating, float)):
        return None if _np.isnan(o) else float(o)
    if o is _pd.NA:
        return None
    if isinstance(o, _np.ndarray):
        return _clean(o.tolist())
    return o if isinstance(o, (int, str, type(None))) else str(o)
_out = {}
for _name in ["resultados", "RED", "sens", "cmp", "rel", "refs", "opt", "vqe", "tablita"]:
    _v = globals().get(_name)
    if isinstance(_v, _pd.DataFrame):
        _out[_name] = _clean(_v)
_out["E_SV"] = _clean({float(k): v for k, v in E_SV.items()}) if "E_SV" in globals() else None
_out["SHOTS_SCALE"] = float(SHOTS_SCALE)
_out["SEED"] = _clean(globals().get("SEED"))
_out["CZ_ANSATZ"] = _clean(globals().get("CZ_ANSATZ"))
_out["meas_extra"] = _clean({float(d): {k: MEAS[d][k] for k in ("groups", "K", "shots_pilot", "capped") if k in MEAS[d]} for d in MEAS})
for _name in ["RUIDO", "fez", "MIT_HW", "HW"]:
    _v = globals().get(_name)
    if _v is not None:
        _out[_name] = _clean(_v)
_json.dump(_out, open("vqe_run_export.json", "w"), indent=1, ensure_ascii=False)
print("exported", list(_out))
'''
nb["cells"].append({"cell_type": "code", "metadata": {}, "execution_count": None, "outputs": [], "source": src})
json.dump(nb, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
