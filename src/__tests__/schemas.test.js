import { describe, it, expect } from "vitest";
import {
  technicalInitiativeSchema,
  requiredTechnicalFields
} from "../schemas/technicalInitiativeSchema";
import {
  businessUseCaseSchema,
  requiredBusinessFields,
  riskTypes,
  riskLevels,
  approvalItems
} from "../schemas/businessUseCaseSchema";

// Tipos de campo validos en ambos esquemas.
const VALID_TYPES = [
  "text", "email", "number", "date", "textarea", "select", "checkbox-group", "risk-matrix", "approval-table",
  "radio", "currency", "string-list", "record-list", "impacted-element", "readonly-computed"
];

function allFields(schema) {
  return schema.flatMap((s) => s.fields);
}

describe("technicalInitiativeSchema", () => {
  it("tiene 9 secciones con id y titulo", () => {
    expect(technicalInitiativeSchema).toHaveLength(9);
    for (const s of technicalInitiativeSchema) {
      expect(typeof s.id).toBe("string");
      expect(s.id.length).toBeGreaterThan(0);
      expect(typeof s.title).toBe("string");
      expect(Array.isArray(s.fields)).toBe(true);
    }
  });

  it("todos los campos tienen name y type valido", () => {
    for (const f of allFields(technicalInitiativeSchema)) {
      expect(typeof f.name).toBe("string");
      expect(VALID_TYPES).toContain(f.type);
    }
  });

  it("no hay nombres de campo duplicados", () => {
    const names = allFields(technicalInitiativeSchema).map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("los selects y checkbox-groups definen opciones", () => {
    for (const f of allFields(technicalInitiativeSchema)) {
      if (f.type === "select" || f.type === "checkbox-group") {
        expect(Array.isArray(f.options)).toBe(true);
        expect(f.options.length).toBeGreaterThan(0);
      }
    }
  });

  it("requiredTechnicalFields corresponde a los campos marcados required", () => {
    const expected = allFields(technicalInitiativeSchema).filter((f) => f.required).map((f) => f.name);
    expect(requiredTechnicalFields).toEqual(expected);
    expect(requiredTechnicalFields).toContain("nombre");
    expect(requiredTechnicalFields).toContain("riesgoInherente");
  });
});

describe("businessUseCaseSchema", () => {
  it("tiene 9 secciones", () => {
    expect(businessUseCaseSchema).toHaveLength(9);
  });

  it("todos los campos tienen name y type valido", () => {
    for (const f of allFields(businessUseCaseSchema)) {
      expect(typeof f.name).toBe("string");
      expect(VALID_TYPES).toContain(f.type);
    }
  });

  it("no hay nombres de campo duplicados", () => {
    const names = allFields(businessUseCaseSchema).map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("incluye la matriz de riesgos y la tabla de aprobaciones", () => {
    const types = allFields(businessUseCaseSchema).map((f) => f.type);
    expect(types).toContain("risk-matrix");
    expect(types).toContain("approval-table");
  });

  it("expone los 11 tipos de riesgo y 4 niveles", () => {
    expect(riskTypes).toHaveLength(11);
    expect(riskLevels).toEqual(["Bajo", "Medio", "Alto", "Crítico"]);
    expect(approvalItems).toHaveLength(7);
    expect(approvalItems).not.toContain("Nivel de riesgo total preliminar");
  });

  it("incluye los tipos nuevos: colecciones, moneda, radio, elemento impactado y riesgo total de solo lectura", () => {
    const byName = Object.fromEntries(allFields(businessUseCaseSchema).map((f) => [f.name, f.type]));
    expect(byName.objetivosSecundarios).toBe("string-list");
    expect(byName.tiposInformacion).toBe("record-list");
    expect(byName.kpis).toBe("record-list");
    expect(byName.valorEconomicoCop).toBe("currency");
    expect(byName.supervisionHumana).toBe("radio");
    expect(byName.procesoImpactado).toBe("impacted-element");
    expect(byName.riesgoTotal).toBe("readonly-computed");
  });

  it("los selects, radios, checkbox-groups y elemento impactado definen opciones", () => {
    for (const f of allFields(businessUseCaseSchema)) {
      if (["select", "radio", "checkbox-group", "impacted-element"].includes(f.type)) {
        expect(f.options.length).toBeGreaterThan(0);
      }
    }
  });

  it("no contiene la seccion Instrucciones de Diligenciamiento", () => {
    expect(JSON.stringify(businessUseCaseSchema)).not.toContain("Instrucciones de Diligenciamiento");
  });

  it("requiredBusinessFields corresponde a los campos marcados required", () => {
    const expected = allFields(businessUseCaseSchema).filter((f) => f.required).map((f) => f.name);
    expect(requiredBusinessFields).toEqual(expected);
    expect(requiredBusinessFields).toContain("nombre");
    expect(requiredBusinessFields).toContain("descripcionProblema");
  });
});