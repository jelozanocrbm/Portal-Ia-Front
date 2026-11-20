import { describe, it, expect } from "vitest";
import {
  createInitialState, normalizeDraft, computeRiskTotal, computeProgress, validateBusiness,
  buildSubmissionPayload, formatCop, parseCop, createEmptyRecord, NOT_CALCULATED
} from "../utils/businessUseCaseModel";
import { riskTypes, approvalItems, requiredBusinessFields, kpiItemFields, businessUseCaseSchema } from "../schemas/businessUseCaseSchema";
import { ELEMENTOS_IMPACTADOS, IMPACTED_ELEMENT_FIELDS } from "../schemas/catalogs";

function validKpi(extra = {}) {
  return { ...createEmptyRecord(kpiItemFields), nombre: "Tiempo", lineaBase: "10", meta: "5", fuente: "ERP", ...extra };
}
function validState() {
  const s = createInitialState();
  for (const name of requiredBusinessFields) s[name] = "valor";
  s.procesoImpactado = "Sistema";
  s.detalleElemento.Sistema.nombre = "Core";
  s.kpis = [validKpi()];
  return s;
}

describe("createInitialState", () => {
  it("devuelve el estado completo", () => {
    const s = createInitialState();
    expect(Object.keys(s.matrizRiesgos)).toEqual(riskTypes);
    for (const r of riskTypes) expect(s.matrizRiesgos[r]).toEqual({ nivel: "", descripcion: "", control: "" });
    expect(Object.keys(s.aprobaciones)).toEqual(approvalItems);
    expect(Object.keys(s.detalleElemento)).toEqual([...ELEMENTOS_IMPACTADOS]);
    expect(s.objetivosSecundarios).toEqual([]);
    expect(s.tiposInformacion).toEqual([]);
    expect(s.kpis).toEqual([]);
    expect(s.riesgoTotal).toBe(NOT_CALCULATED);
    expect(s.schemaVersion).toBe("1.0.1");
  });
});

describe("computeRiskTotal", () => {
  const m = (niveles) => {
    const s = createInitialState().matrizRiesgos;
    niveles.forEach((n, i) => { s[riskTypes[i]].nivel = n; });
    return s;
  };
  it("sin niveles -> No calculado", () => {
    expect(computeRiskTotal(m([]))).toBe("No calculado");
    expect(computeRiskTotal(null)).toBe("No calculado");
  });
  it("toma el maximo", () => {
    expect(computeRiskTotal(m(["Bajo"]))).toBe("Bajo");
    expect(computeRiskTotal(m(["Bajo", "Alto", "Medio"]))).toBe("Alto");
    expect(computeRiskTotal(m(["Bajo", "Crítico", "Alto"]))).toBe("Crítico");
  });
  it("ignora niveles invalidos", () => {
    expect(computeRiskTotal(m(["Bajo", "xx", "constructor"]))).toBe("Bajo");
  });
});

describe("normalizeDraft (migracion)", () => {
  it("no lanza con basura y devuelve el estado inicial", () => {
    for (const bad of [null, undefined, 5, "x", [], { matrizRiesgos: null, aprobaciones: 3, kpis: 7 }]) {
      const s = normalizeDraft(bad);
      expect(Object.keys(s.matrizRiesgos)).toEqual(riskTypes);
      expect(Object.keys(s.aprobaciones)).toEqual(approvalItems);
    }
  });

  it("migra strings a colecciones", () => {
    const s = normalizeDraft({
      objetivosSecundarios: "- Reducir tiempos\n2. Mejorar calidad\n\n",
      kpis: "KPI uno\nKPI dos",
      tiposInformacion: "Tickets historicos"
    });
    expect(s.objetivosSecundarios).toEqual(["Reducir tiempos", "Mejorar calidad"]);
    expect(s.kpis.map((k) => k.nombre)).toEqual(["KPI uno", "KPI dos"]);
    expect(s.kpis[0].lineaBase).toBe("");
    expect(s.tiposInformacion).toHaveLength(1);
    expect(s.tiposInformacion[0].descripcionDatos).toBe("Tickets historicos");
    expect(s.tiposInformacion[0].clasificacionTratamiento.datosPersonales).toBe("");
  });

  it("Si -> Sí, Critico -> Crítico y claves de riesgo sin tilde", () => {
    const s = normalizeDraft({
      supervisionHumana: "Si",
      criticidadActual: "Critica",
      matrizRiesgos: { "Seguridad de informacion": { nivel: "Critico", descripcion: "d" }, "Riesgo de sesgo": null },
      aprobaciones: { "Requiere revision de Seguridad": "Si", "Nivel de riesgo total preliminar": "Alto" }
    });
    expect(s.supervisionHumana).toBe("Sí");
    expect(s.criticidadActual).toBe("Crítica");
    expect(s.matrizRiesgos["Seguridad de información"]).toEqual({ nivel: "Crítico", descripcion: "d", control: "" });
    expect(s.matrizRiesgos["Riesgo de sesgo"]).toEqual({ nivel: "", descripcion: "", control: "" });
    expect(s.aprobaciones["Requiere revisión de Seguridad"]).toBe("Sí");
    expect(Object.keys(s.aprobaciones)).toEqual(approvalItems);
    expect(s.riesgoTotal).toBe("Crítico");
  });

  it("valores no reconocidos pasan a legado y el select queda vacio", () => {
    const s = normalizeDraft({ datosSuficientes: "Por evaluar", estado: "En evaluación", procesoImpactado: "Proceso de conciliación" });
    expect(s.datosSuficientes).toBe("");
    expect(s.estado).toBe("");
    expect(s.procesoImpactado).toBe("");
    expect(s.legado).toEqual({ datosSuficientes: "Por evaluar", estado: "En evaluación", procesoImpactado: "Proceso de conciliación" });
  });

  it("checkbox-group: string legado y valores fuera de catalogo", () => {
    const s = normalizeDraft({ usuariosBeneficiados: "Bancos, Comercios", impactoActual: ["Riesgos", "Otro raro"] });
    expect(s.usuariosBeneficiados).toEqual(["Bancos", "Comercios"]);
    expect(s.impactoActual).toEqual(["Riesgos"]);
    expect(s.legado.impactoActual).toBe("Otro raro");
  });

  it("ida y vuelta de un borrador v1.0.1 conserva todo", () => {
    const s = validState();
    s.objetivosSecundarios = ["a", "b"];
    s.tiposInformacion = normalizeDraft({
      tiposInformacion: [{ tipo: "Documental", clasificacionTratamiento: { datosPersonales: "N/A" } }]
    }).tiposInformacion;
    s.detalleElemento.Servicio.disponibilidadRequerida = "99.5";
    const back = normalizeDraft(JSON.parse(JSON.stringify(s)));
    expect(back.objetivosSecundarios).toEqual(["a", "b"]);
    expect(back.tiposInformacion[0].tipo).toBe("Documental");
    expect(back.tiposInformacion[0].clasificacionTratamiento.datosPersonales).toBe("N/A");
    expect(back.detalleElemento.Sistema.nombre).toBe("Core");
    expect(back.detalleElemento.Servicio.disponibilidadRequerida).toBe("99.5");
    expect(back.kpis[0].nombre).toBe("Tiempo");
  });
});

describe("valorEconomicoCop limpio", () => {
  it("no reinterpreta valores ya limpios al normalizar ni al enviar", () => {
    for (const v of ["0.125", "100.123", "1500000"]) {
      expect(normalizeDraft({ valorEconomicoCop: v }).valorEconomicoCop).toBe(v);
      expect(buildSubmissionPayload({ valorEconomicoCop: v }).valorEconomicoCop).toBe(v);
    }
  });
});

describe("computeProgress", () => {
  it("0 al inicio y sube al llenar campos", () => {
    const s = createInitialState();
    expect(computeProgress(s)).toBe(0);
    s.nombre = "x";
    expect(computeProgress(s)).toBeGreaterThan(0);
  });
  it("los campos condicionales visibles aportan al avance", () => {
    const s = createInitialState();
    s.procesoImpactado = "Proceso";
    const a = computeProgress(s);
    s.detalleElemento.Proceso.nombre = "Conciliacion";
    expect(computeProgress(s)).toBeGreaterThan(a);
    s.detalleElemento.Sistema.nombre = "oculto";
    const b = computeProgress(s);
    s.detalleElemento.Sistema.owner = "oculto";
    expect(computeProgress(s)).toBe(b);
  });
  it("un KPI completo cuenta y uno incompleto no", () => {
    const s = createInitialState();
    s.kpis = [validKpi({ meta: "" })];
    const incompleto = computeProgress(s);
    s.kpis = [validKpi()];
    expect(computeProgress(s)).toBeGreaterThan(incompleto);
  });
  it("llega a 100 con todo completo y no lanza con entradas invalidas", () => {
    const s = createInitialState();
    for (const f of businessUseCaseSchema.flatMap((sec) => sec.fields)) {
      switch (f.type) {
        case "checkbox-group": s[f.name] = [f.options[0]]; break;
        case "select": case "radio": case "impacted-element": s[f.name] = f.options[0]; break;
        case "string-list": s[f.name] = ["x"]; break;
        case "record-list": {
          const rec = createEmptyRecord(f.itemFields);
          for (const k of f.completeKeys) rec[k] = "x";
          s[f.name] = [rec];
          break;
        }
        case "risk-matrix": s[f.name][riskTypes[0]].nivel = "Bajo"; break;
        case "approval-table": for (const a of approvalItems) s[f.name][a] = "Sí"; break;
        case "readonly-computed": break;
        case "currency": s[f.name] = "100"; break;
        default: s[f.name] = "x";
      }
    }
    s.procesoImpactado = "Sistema";
    for (const cf of IMPACTED_ELEMENT_FIELDS.Sistema) {
      s.detalleElemento.Sistema[cf.name] = cf.type === "select" ? cf.options[0] : "x";
    }
    expect(computeProgress(s)).toBe(100);
    expect(() => computeProgress(null)).not.toThrow();
    expect(computeProgress(null)).toBeGreaterThanOrEqual(0);
  });
});

describe("validateBusiness", () => {
  it("estado vacio: obligatorios + kpis", () => {
    const errs = validateBusiness(createInitialState());
    for (const n of requiredBusinessFields) expect(errs[n]).toBeTruthy();
    expect(errs.kpis).toBeTruthy();
    expect(Object.keys(errs)).toHaveLength(requiredBusinessFields.length + 1);
  });
  it("estado valido sin errores", () => {
    expect(validateBusiness(validState())).toEqual({});
  });
  it("exige el nombre del elemento seleccionado", () => {
    const s = validState();
    s.detalleElemento.Sistema.nombre = "";
    expect(validateBusiness(s)["detalleElemento.nombre"]).toBeTruthy();
  });
  it("KPI incompleto genera errores por indice", () => {
    const s = validState();
    s.kpis.push(validKpi({ nombre: "", fuente: "" }));
    const errs = validateBusiness(s);
    expect(errs["kpis.1.nombre"]).toBeTruthy();
    expect(errs["kpis.1.fuente"]).toBeTruthy();
    expect(errs["kpis.0.nombre"]).toBeUndefined();
  });
  it("disponibilidad requerida 0-100 con decimales", () => {
    const check = (v) => {
      const s = validState();
      s.procesoImpactado = "Servicio";
      s.detalleElemento.Servicio.nombre = "Svc";
      s.detalleElemento.Servicio.disponibilidadRequerida = v;
      return validateBusiness(s)["detalleElemento.disponibilidadRequerida"];
    };
    for (const ok of ["0", "100", "99.5", "99,9", ""]) expect(check(ok)).toBeUndefined();
    for (const bad of ["-1", "101", "abc", "100.1"]) expect(check(bad)).toBeTruthy();
  });
});

describe("buildSubmissionPayload", () => {
  it("poda detalleElemento, recalcula riesgoTotal, filtra vacios y agrega schemaVersion", () => {
    const s = createInitialState();
    s.procesoImpactado = "Sistema";
    s.detalleElemento.Sistema.nombre = "Core";
    s.kpis = [validKpi()];
    s.detalleElemento.Proceso.nombre = "no debe enviarse";
    s.objetivosSecundarios = ["uno", "  ", ""];
    s.riesgoTotal = "Bajo"; // el cliente no puede forzarlo
    s.matrizRiesgos["Privacidad de datos"].nivel = "Alto";
    s.matrizRiesgos["Riesgo de sesgo"].nivel = "Medio";
    s.valorEconomicoCop = "1.500.000";
    s.kpis.push(createEmptyRecord(kpiItemFields));
    const p = buildSubmissionPayload(s);
    expect(Object.keys(p.detalleElemento)).toEqual(["Sistema"]);
    expect(p.detalleElemento.Sistema.nombre).toBe("Core");
    expect(p.riesgoTotal).toBe("Alto");
    expect(p.objetivosSecundarios).toEqual(["uno"]);
    expect(p.kpis).toHaveLength(1);
    expect(p.schemaVersion).toBe("1.0.1");
    expect(p.valorEconomicoCop).toBe("1500000");
    expect(p.legado).toBeUndefined();
  });
  it("sin elemento elegido detalleElemento queda vacio y riesgo 'No calculado'", () => {
    const p = buildSubmissionPayload(createInitialState());
    expect(p.detalleElemento).toEqual({});
    expect(p.riesgoTotal).toBe("No calculado");
  });
});

describe("moneda COP", () => {
  it("parseCop limpia el formato", () => {
    expect(parseCop("$ 1.500.000,50")).toBe("1500000.5");
    expect(parseCop("1.500.000")).toBe("1500000");
    expect(parseCop("1500000.5")).toBe("1500000.5");
    expect(parseCop("abc")).toBe("");
    expect(parseCop(2500)).toBe("2500");
  });
  it("formatCop formatea solo para mostrar", () => {
    expect(formatCop("")).toBe("");
    expect(formatCop("1500000").replace(/\D/g, "")).toBe("1500000");
    expect(formatCop("1500000")).toMatch(/^1[.\s]500[.\s]000$/);
  });
});
