// Lógica pura (sin Vue) de la Ficha de Caso de Uso de IA v1.0.1:
// estado inicial, migración de borradores, riesgo total, avance, validación y payload.

import {
  businessUseCaseSchema, requiredBusinessFields, riskTypes, approvalItems, SCHEMA_VERSION
} from "../schemas/businessUseCaseSchema";
import {
  ELEMENTOS_IMPACTADOS, IMPACTED_ELEMENT_FIELDS, RISK_LEVELS, RISK_LEVEL_VALUE, SI_NO
} from "../schemas/catalogs";

export const NOT_CALCULATED = "No calculado";
const ALL_FIELDS = businessUseCaseSchema.flatMap((s) => s.fields);

// ---------- helpers ----------
// Clave de comparación sin tildes ni mayúsculas ("Si" == "Sí", "Critico" == "Crítico").
function key(v) {
  return String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}
function canonical(value, catalog) {
  if (typeof value !== "string") return null;
  const k = key(value);
  if (!k) return null;
  return catalog.find((o) => key(o) === k) ?? null;
}
function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function isBlank(v) {
  return Array.isArray(v) ? v.length === 0 : String(v ?? "").trim() === "";
}
function asList(v) {
  return Array.isArray(v) ? v : [];
}
function splitLines(text) {
  return String(text ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
    .filter(Boolean);
}
function asText(v) {
  if (typeof v === "string") return v;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return null;
}

// ---------- moneda COP ----------
// Devuelve el número limpio como string ("1500000.5"). "$ 1.500.000,50" -> "1500000.5".
export function parseCop(value) {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? String(value) : "";
  let s = String(value ?? "").replace(/[^\d.,]/g, "");
  if (!s) return "";
  if (s.includes(",")) {
    // La coma es el separador decimal y los puntos son miles.
    const idx = s.indexOf(",");
    s = s.slice(0, idx).replace(/\./g, "") + "." + s.slice(idx + 1).replace(/[.,]/g, "");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  } else {
    const idx = s.indexOf(".");
    if (idx >= 0) s = s.slice(0, idx) + "." + s.slice(idx + 1).replace(/\./g, "");
  }
  let [int = "", frac = ""] = s.split(".");
  int = int.replace(/^0+(?=\d)/, "");
  frac = frac.replace(/0+$/, "");
  if (!int && !frac) return "";
  return frac ? `${int || "0"}.${frac}` : int || "0";
}
// Valor ya limpio (^\d+(\.\d+)?$) se conserva tal cual; solo se reinterpreta el formato con coma o miles.
function cleanCop(value) {
  if (typeof value === "string" && /^\d+(\.\d+)?$/.test(value)) return value;
  return parseCop(value);
}
export function formatCop(value) {
  const clean = parseCop(value);
  if (clean === "") return "";
  return Number(clean).toLocaleString("es-CO", { maximumFractionDigits: 2 });
}

// ---------- estado inicial ----------
export function createEmptyRecord(itemFields) {
  const rec = {};
  for (const f of itemFields) {
    if (f.type === "heading") continue;
    if (f.parent) {
      rec[f.parent] = rec[f.parent] ?? {};
      rec[f.parent][f.name] = "";
    } else rec[f.name] = "";
  }
  return rec;
}
function emptyDetalle() {
  const d = {};
  for (const tipo of ELEMENTOS_IMPACTADOS) {
    d[tipo] = {};
    for (const f of IMPACTED_ELEMENT_FIELDS[tipo]) d[tipo][f.name] = "";
  }
  return d;
}

export function createInitialState() {
  const state = {};
  for (const field of ALL_FIELDS) {
    switch (field.type) {
      case "checkbox-group":
      case "string-list":
      case "record-list":
        state[field.name] = [];
        break;
      case "risk-matrix":
        state[field.name] = {};
        for (const r of riskTypes) state[field.name][r] = { nivel: "", descripcion: "", control: "" };
        break;
      case "approval-table":
        state[field.name] = {};
        for (const a of approvalItems) state[field.name][a] = "";
        break;
      case "readonly-computed":
        state[field.name] = NOT_CALCULATED;
        break;
      default:
        state[field.name] = "";
    }
  }
  state.detalleElemento = emptyDetalle();
  state.legado = {};
  state.schemaVersion = SCHEMA_VERSION;
  return state;
}

// ---------- riesgo total ----------
export function computeRiskTotal(matriz) {
  let max = 0;
  if (isPlainObject(matriz)) {
    for (const row of Object.values(matriz)) {
      const v = isPlainObject(row) && typeof row.nivel === "string" ? RISK_LEVEL_VALUE[row.nivel] : undefined;
      if (typeof v === "number" && v > max) max = v;
    }
  }
  return max ? RISK_LEVELS[max - 1] : NOT_CALCULATED;
}

// ---------- migración de borradores ----------
function mergeRecord(itemFields, raw) {
  const rec = createEmptyRecord(itemFields);
  if (!isPlainObject(raw)) return rec;
  for (const f of itemFields) {
    if (f.type === "heading") continue;
    const src = f.parent ? raw[f.parent] : raw;
    const v = isPlainObject(src) || (!f.parent && src === raw) ? src?.[f.name] : undefined;
    let out = "";
    if (f.type === "select" || f.type === "radio-group") out = canonical(v, f.options) ?? "";
    else out = asText(v) ?? "";
    if (f.parent) rec[f.parent][f.name] = out;
    else rec[f.name] = out;
  }
  return rec;
}

function normalizeRecordList(field, v) {
  const empty = () => createEmptyRecord(field.itemFields);
  const fromText = (text) => {
    const r = empty();
    r[field.legacy.key] = text;
    return r;
  };
  if (typeof v === "string") {
    if (!v.trim()) return [];
    return field.legacy.mode === "lines" ? splitLines(v).map(fromText) : [fromText(v.trim())];
  }
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const it of v) {
    if (typeof it === "string") {
      if (it.trim()) out.push(fromText(it.trim()));
    } else if (isPlainObject(it)) out.push(mergeRecord(field.itemFields, it));
  }
  return out;
}

export function normalizeDraft(raw) {
  try {
    const base = createInitialState();
    if (!isPlainObject(raw)) return base;
    if (isPlainObject(raw.legado)) {
      for (const [k, v] of Object.entries(raw.legado)) if (typeof v === "string" && v.trim()) base.legado[k] = v;
    }
    const setLegacy = (name, v) => { base.legado[name] = String(v).trim(); };

    for (const field of ALL_FIELDS) {
      const v = raw[field.name];
      if (v === undefined || v === null) continue;
      const name = field.name;
      switch (field.type) {
        case "text": case "email": case "date": case "textarea": case "number": {
          const t = asText(v);
          if (t !== null) base[name] = t;
          break;
        }
        case "currency":
          base[name] = cleanCop(v);
          break;
        case "select": case "radio": case "impacted-element": {
          const t = asText(v);
          if (t === null || !t.trim()) break;
          const c = canonical(t, field.options);
          if (c) { base[name] = c; delete base.legado[name]; } else setLegacy(name, t);
          break;
        }
        case "checkbox-group": {
          const items = Array.isArray(v) ? v : typeof v === "string" ? v.split(/[,;\n]/) : [];
          const out = [];
          const unknown = [];
          for (const it of items) {
            if (typeof it !== "string" || !it.trim()) continue;
            const c = canonical(it, field.options);
            if (c) { if (!out.includes(c)) out.push(c); } else unknown.push(it.trim());
          }
          base[name] = out;
          if (unknown.length) setLegacy(name, unknown.join(", "));
          break;
        }
        case "string-list": {
          if (typeof v === "string") base[name] = splitLines(v);
          else if (Array.isArray(v)) base[name] = v.filter((x) => typeof x === "string");
          break;
        }
        case "record-list":
          base[name] = normalizeRecordList(field, v);
          break;
        case "risk-matrix": {
          if (!isPlainObject(v)) break;
          for (const [k, row] of Object.entries(v)) {
            const type = riskTypes.find((r) => key(r) === key(k));
            if (!type || !isPlainObject(row)) continue;
            base[name][type] = {
              nivel: canonical(row.nivel, RISK_LEVELS) ?? "",
              descripcion: asText(row.descripcion) ?? "",
              control: asText(row.control) ?? ""
            };
          }
          break;
        }
        case "approval-table": {
          if (!isPlainObject(v)) break;
          for (const [k, val] of Object.entries(v)) {
            const item = approvalItems.find((a) => key(a) === key(k));
            if (item) base[name][item] = canonical(val, SI_NO) ?? "";
          }
          break;
        }
        default:
          break; // readonly-computed: siempre se recalcula
      }
    }

    if (isPlainObject(raw.detalleElemento)) {
      for (const [k, block] of Object.entries(raw.detalleElemento)) {
        const tipo = ELEMENTOS_IMPACTADOS.find((e) => key(e) === key(k));
        if (!tipo || !isPlainObject(block)) continue;
        for (const f of IMPACTED_ELEMENT_FIELDS[tipo]) {
          const val = block[f.name];
          base.detalleElemento[tipo][f.name] =
            f.type === "select" ? canonical(val, f.options) ?? "" : asText(val) ?? "";
        }
      }
    }
    base.riesgoTotal = computeRiskTotal(base.matrizRiesgos);
    return base;
  } catch {
    return createInitialState();
  }
}

// ---------- avance ----------
function itemComplete(field, item) {
  return field.completeKeys.every((k) => !isBlank(item?.[k]));
}

export function computeProgress(state) {
  const s = isPlainObject(state) ? state : {};
  let done = 0;
  let total = 0;
  const count = (ok) => { total += 1; if (ok) done += 1; };
  for (const f of ALL_FIELDS) {
    switch (f.type) {
      case "risk-matrix":
        count(Object.values(isPlainObject(s.matrizRiesgos) ? s.matrizRiesgos : {}).some((r) => !isBlank(r?.nivel)));
        break;
      case "approval-table":
        count(approvalItems.every((i) => !isBlank(s.aprobaciones?.[i])));
        break;
      case "string-list":
        count(asList(s[f.name]).some((x) => !isBlank(x)));
        break;
      case "record-list":
        count(asList(s[f.name]).some((it) => itemComplete(f, it)));
        break;
      case "readonly-computed":
        break;
      default:
        count(!isBlank(s[f.name]));
    }
  }
  const tipo = s.procesoImpactado;
  if (ELEMENTOS_IMPACTADOS.includes(tipo)) {
    for (const cf of IMPACTED_ELEMENT_FIELDS[tipo]) count(!isBlank(s.detalleElemento?.[tipo]?.[cf.name]));
  }
  return total ? Math.round((done / total) * 100) : 0;
}

// ---------- validación ----------
export function isValidAvailability(v) {
  const s = String(v ?? "").trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return false;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n <= 100;
}

const REQUIRED_MSG = "Este campo es obligatorio.";

// Devuelve un objeto { clave: mensaje }. Vacío = válido.
export function validateBusiness(state) {
  const s = isPlainObject(state) ? state : {};
  const errs = {};
  for (const name of requiredBusinessFields) {
    if (isBlank(s[name])) errs[name] = REQUIRED_MSG;
  }
  const tipo = s.procesoImpactado;
  if (ELEMENTOS_IMPACTADOS.includes(tipo)) {
    const block = s.detalleElemento?.[tipo];
    for (const cf of IMPACTED_ELEMENT_FIELDS[tipo]) {
      if (cf.required && isBlank(block?.[cf.name])) errs[`detalleElemento.${cf.name}`] = REQUIRED_MSG;
    }
    if (tipo === "Servicio" && !isBlank(block?.disponibilidadRequerida) && !isValidAvailability(block.disponibilidadRequerida)) {
      errs["detalleElemento.disponibilidadRequerida"] = "Ingrese un número entre 0 y 100 (acepta decimales).";
    }
  }
  const kpiField = ALL_FIELDS.find((f) => f.name === "kpis");
  const kpis = asList(s.kpis);
  if (!kpis.some((k) => itemComplete(kpiField, k))) {
    errs.kpis = "Agregue al menos un KPI con nombre, línea base, meta y fuente de medición.";
  }
  kpis.forEach((k, i) => {
    for (const rk of kpiField.requiredKeys) if (isBlank(k?.[rk])) errs[`kpis.${i}.${rk}`] = REQUIRED_MSG;
  });
  return errs;
}

// ---------- payload de envío ----------
function recordHasContent(rec) {
  return Object.values(rec).some((v) => (isPlainObject(v) ? recordHasContent(v) : !isBlank(v)));
}

export function buildSubmissionPayload(state) {
  let clone;
  try { clone = JSON.parse(JSON.stringify(state ?? {})); } catch { clone = {}; }
  const n = normalizeDraft(clone);
  const payload = { ...n };
  payload.objetivosSecundarios = n.objetivosSecundarios.map((x) => x.trim()).filter(Boolean);
  payload.tiposInformacion = n.tiposInformacion.filter(recordHasContent);
  payload.kpis = n.kpis.filter(recordHasContent);
  payload.valorEconomicoCop = cleanCop(n.valorEconomicoCop);
  payload.detalleElemento = ELEMENTOS_IMPACTADOS.includes(n.procesoImpactado)
    ? { [n.procesoImpactado]: n.detalleElemento[n.procesoImpactado] }
    : {};
  payload.riesgoTotal = computeRiskTotal(n.matrizRiesgos);
  payload.schemaVersion = SCHEMA_VERSION;
  // Solo se envían los valores heredados cuyo campo sigue vacío.
  const legado = {};
  for (const [k, v] of Object.entries(n.legado)) if (isBlank(n[k])) legado[k] = v;
  if (Object.keys(legado).length) payload.legado = legado;
  else delete payload.legado;
  return payload;
}
