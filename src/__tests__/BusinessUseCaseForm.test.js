import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount } from "@vue/test-utils";

const submitBusinessUseCase = vi.fn();
vi.mock("@/services/SubmissionService", () => ({
  submissionService: {
    submitBusinessUseCase: (...a) => submitBusinessUseCase(...a),
    submitTechnicalInitiative: vi.fn()
  }
}));

import BusinessUseCaseForm from "../views/public/BusinessUseCaseForm.vue";
import { businessUseCaseSchema, requiredBusinessFields, riskTypes, approvalItems } from "../schemas/businessUseCaseSchema";
import { ESTADOS, IMPACTED_ELEMENT_FIELDS, ELEMENTOS_IMPACTADOS } from "../schemas/catalogs";

const DRAFT_KEY = "coeia_caso_uso_draft_v1";

function mountForm() {
  return mount(BusinessUseCaseForm, {
    global: { stubs: { NotificationBanner: { template: "<div />", methods: { show() {}, autoHide() {}, dismiss() {} } } } }
  });
}
const allFields = businessUseCaseSchema.flatMap((s) => s.fields);
const labelText = (l) => l.text().replace(/\s*\*$/, "");
const btn = (wrapper, text) => wrapper.findAll("button").find((b) => b.text() === text);

describe("BusinessUseCaseForm", () => {
  beforeEach(() => {
    submitBusinessUseCase.mockReset();
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza las 9 secciones del esquema y no incluye Instrucciones de Diligenciamiento", () => {
    const wrapper = mountForm();
    expect(wrapper.findAll(".section").length).toBe(businessUseCaseSchema.length);
    expect(wrapper.text()).not.toContain("Instrucciones de Diligenciamiento");
  });

  it("inicializa la matriz de riesgos con una fila por tipo", () => {
    const wrapper = mountForm();
    const matriz = wrapper.vm.form.matrizRiesgos;
    expect(Object.keys(matriz)).toEqual(riskTypes);
    for (const r of riskTypes) {
      expect(matriz[r]).toEqual({ nivel: "", descripcion: "", control: "" });
    }
  });

  it("inicializa la tabla de aprobaciones con las 7 filas", () => {
    const wrapper = mountForm();
    expect(Object.keys(wrapper.vm.form.aprobaciones)).toEqual(approvalItems);
    expect(approvalItems).toHaveLength(7);
    expect(wrapper.findAll("table.matrix input[type=radio]").length).toBe(7 * 2);
  });

  it("renderiza el select de nivel con las 4 opciones (+ vacio) por fila de riesgo", () => {
    const wrapper = mountForm();
    const selects = wrapper.findAll("table.matrix select");
    expect(selects.length).toBe(riskTypes.length);
    expect(selects[0].findAll("option").length).toBe(5);
  });

  it("los selects del esquema muestran exactamente su catalogo (estado: Seleccione + 8)", () => {
    const wrapper = mountForm();
    const opts = wrapper.findAll("#estado option").map((o) => o.text());
    expect(opts).toEqual(["Seleccione...", ...ESTADOS]);
    for (const f of allFields.filter((x) => x.type === "select")) {
      expect(wrapper.findAll(`#${f.name} option`).map((o) => o.text())).toEqual(["Seleccione...", ...f.options]);
    }
  });

  it("riesgo total es de solo lectura, inicia 'No calculado' y sigue el MAX de la matriz", async () => {
    const wrapper = mountForm();
    const input = wrapper.find("#riesgoTotal");
    expect(input.attributes("readonly")).toBeDefined();
    expect(input.element.value).toBe("No calculado");
    const selects = wrapper.findAll("table.matrix select");
    await selects[0].setValue("Medio");
    await selects[1].setValue("Crítico");
    await selects[2].setValue("Bajo");
    expect(wrapper.find("#riesgoTotal").element.value).toBe("Crítico");
  });

  it("muestra los 8 campos propios de cada tipo de elemento impactado", async () => {
    const wrapper = mountForm();
    expect(wrapper.find(".element-block").exists()).toBe(false);
    for (const tipo of ELEMENTOS_IMPACTADOS) {
      await wrapper.find("#procesoImpactado").setValue(tipo);
      const labels = wrapper.findAll(".element-block label").map(labelText);
      expect(labels).toEqual(IMPACTED_ELEMENT_FIELDS[tipo].map((f) => f.label));
      expect(labels).toHaveLength(8);
    }
  });

  it("los datos del elemento persisten al cambiar de tipo y volver", async () => {
    const wrapper = mountForm();
    await wrapper.find("#procesoImpactado").setValue("Sistema");
    await wrapper.find("#det-nombre").setValue("Core bancario");
    await wrapper.find("#det-criticidadNegocio").setValue("Alta");
    await wrapper.find("#procesoImpactado").setValue("Proceso");
    expect(wrapper.find("#det-nombre").element.value).toBe("");
    await wrapper.find("#procesoImpactado").setValue("Sistema");
    expect(wrapper.find("#det-nombre").element.value).toBe("Core bancario");
    expect(wrapper.find("#det-criticidadNegocio").element.value).toBe("Alta");
  });

  it("objetivos secundarios: agregar, editar y eliminar", async () => {
    const wrapper = mountForm();
    await btn(wrapper, "+ Agregar objetivo secundario").trigger("click");
    await btn(wrapper, "+ Agregar objetivo secundario").trigger("click");
    expect(wrapper.vm.form.objetivosSecundarios).toEqual(["", ""]);
    await wrapper.find("#objetivosSecundarios-0").setValue("Primero");
    await wrapper.find("#objetivosSecundarios-1").setValue("Segundo");
    expect(wrapper.vm.form.objetivosSecundarios).toEqual(["Primero", "Segundo"]);
    await wrapper.findAll("button").filter((b) => b.text() === "Eliminar")[0].trigger("click");
    expect(wrapper.vm.form.objetivosSecundarios).toEqual(["Segundo"]);
  });

  it("KPIs: agregar, editar y eliminar", async () => {
    const wrapper = mountForm();
    await btn(wrapper, "+ Agregar KPI").trigger("click");
    await btn(wrapper, "+ Agregar KPI").trigger("click");
    expect(wrapper.vm.form.kpis).toHaveLength(2);
    await wrapper.find("#kpis-0-nombre").setValue("Tiempo de respuesta");
    await wrapper.find("#kpis-0-unidad").setValue("Minutos");
    expect(wrapper.vm.form.kpis[0]).toMatchObject({ nombre: "Tiempo de respuesta", unidad: "Minutos" });
    await wrapper.findAll("button").filter((b) => b.text() === "Eliminar KPI")[0].trigger("click");
    expect(wrapper.vm.form.kpis).toHaveLength(1);
    expect(wrapper.vm.form.kpis[0].nombre).toBe("");
  });

  it("tipos de informacion: agregar, 6 preguntas Sí/No/N/A, editar y eliminar", async () => {
    const wrapper = mountForm();
    await btn(wrapper, "+ Agregar tipo de información").trigger("click");
    expect(wrapper.vm.form.tiposInformacion).toHaveLength(1);
    const radios = wrapper.findAll('input[type=radio][name^="tiposInformacion-0-"]');
    expect(radios).toHaveLength(6 * 3);
    await wrapper.find("#tiposInformacion-0-tipo").setValue("Documental");
    await radios[2].setValue(); // primera pregunta -> N/A
    const item = wrapper.vm.form.tiposInformacion[0];
    expect(item.tipo).toBe("Documental");
    expect(item.clasificacionTratamiento.datosPersonales).toBe("N/A");
    await btn(wrapper, "Eliminar Tipo de Información").trigger("click");
    expect(wrapper.vm.form.tiposInformacion).toHaveLength(0);
  });

  it("guardar borrador y reabrir reconstruye elemento, colecciones y valor COP limpio", async () => {
    const wrapper = mountForm();
    await wrapper.find("#procesoImpactado").setValue("Sistema");
    await wrapper.find("#det-nombre").setValue("Core");
    await btn(wrapper, "+ Agregar objetivo secundario").trigger("click");
    await wrapper.find("#objetivosSecundarios-0").setValue("Obj");
    await btn(wrapper, "+ Agregar KPI").trigger("click");
    await wrapper.find("#kpis-0-nombre").setValue("KPI A");
    await btn(wrapper, "+ Agregar tipo de información").trigger("click");
    await wrapper.find("#tiposInformacion-0-tipo").setValue("Técnica");
    await wrapper.find("#valorEconomicoCop").setValue("1.500.000");
    await btn(wrapper, "Guardar borrador").trigger("click");

    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
    expect(saved.valorEconomicoCop).toBe("1500000");
    expect(saved.schemaVersion).toBe("1.0.1");

    const again = mountForm();
    await again.vm.$nextTick();
    expect(again.vm.form.procesoImpactado).toBe("Sistema");
    expect(again.find("#det-nombre").element.value).toBe("Core");
    expect(again.vm.form.objetivosSecundarios).toEqual(["Obj"]);
    expect(again.vm.form.kpis[0].nombre).toBe("KPI A");
    expect(again.vm.form.tiposInformacion[0].tipo).toBe("Técnica");
    expect(again.find("#objetivosSecundarios-0").element.value).toBe("Obj");
  });

  it("un borrador antiguo (strings, 'Si', claves sin tilde, matriz incompleta) monta sin errores", async () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      nombre: "Caso viejo",
      procesoImpactado: "Proceso de conciliación",
      objetivosSecundarios: "Uno\nDos",
      kpis: "KPI viejo",
      tiposInformacion: "Tickets",
      supervisionHumana: "Si",
      datosSuficientes: "Por evaluar",
      matrizRiesgos: { "Seguridad de informacion": { nivel: "Alto" } },
      aprobaciones: { "Nivel de riesgo total preliminar": "Alto", "Requiere revision Juridica": "Si" }
    }));
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const wrapper = mountForm();
    await wrapper.vm.$nextTick();
    expect(errSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
    const f = wrapper.vm.form;
    expect(f.nombre).toBe("Caso viejo");
    expect(f.objetivosSecundarios).toEqual(["Uno", "Dos"]);
    expect(f.kpis[0].nombre).toBe("KPI viejo");
    expect(f.supervisionHumana).toBe("Sí");
    expect(f.matrizRiesgos["Seguridad de información"].nivel).toBe("Alto");
    expect(f.matrizRiesgos["Riesgo de sesgo"]).toEqual({ nivel: "", descripcion: "", control: "" });
    expect(f.aprobaciones["Requiere revisión Jurídica"]).toBe("Sí");
    expect(f.legado.datosSuficientes).toBe("Por evaluar");
    expect(wrapper.find("#riesgoTotal").element.value).toBe("Alto");
  });

  it("Limpiar resetea tambien las colecciones dinamicas", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const wrapper = mountForm();
    await btn(wrapper, "+ Agregar KPI").trigger("click");
    await btn(wrapper, "+ Agregar objetivo secundario").trigger("click");
    await btn(wrapper, "Limpiar").trigger("click");
    expect(wrapper.vm.form.kpis).toEqual([]);
    expect(wrapper.vm.form.objetivosSecundarios).toEqual([]);
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
  });

  it("el Avance % sube al completar campos", async () => {
    const wrapper = mountForm();
    expect(wrapper.find(".pct").text()).toBe("0%");
    await wrapper.find("#nombre").setValue("Mi caso");
    expect(wrapper.find(".pct").text()).not.toBe("0%");
  });

  it("no envia cuando faltan obligatorios", async () => {
    const wrapper = mountForm();
    await wrapper.find("form").trigger("submit.prevent");
    expect(submitBusinessUseCase).not.toHaveBeenCalled();
    // obligatorios simples + al menos un KPI completo
    expect(wrapper.findAll(".field-error").length).toBe(requiredBusinessFields.length + 1);
  });

  it("envia cuando los obligatorios estan completos", async () => {
    submitBusinessUseCase.mockResolvedValue({ submissionId: "BUC-1", type: "business", createdAt: "x" });
    const wrapper = mountForm();
    for (const f of allFields.filter((x) => x.required)) {
      wrapper.vm.form[f.name] = f.options ? f.options[0] : "valor";
    }
    wrapper.vm.form.procesoImpactado = "Sistema";
    wrapper.vm.form.detalleElemento.Sistema.nombre = "Core";
    await btn(wrapper, "+ Agregar KPI").trigger("click");
    wrapper.vm.form.kpis[0].nombre = "KPI";
    wrapper.vm.form.kpis[0].lineaBase = "1";
    wrapper.vm.form.kpis[0].meta = "2";
    wrapper.vm.form.kpis[0].fuente = "ERP";
    await wrapper.find("form").trigger("submit.prevent");
    await Promise.resolve();
    expect(submitBusinessUseCase).toHaveBeenCalledTimes(1);
    const payload = submitBusinessUseCase.mock.calls[0][0];
    expect(payload.schemaVersion).toBe("1.0.1");
    expect(Object.keys(payload.detalleElemento)).toEqual(["Sistema"]);
    expect(payload.riesgoTotal).toBe("No calculado");
  });
});
