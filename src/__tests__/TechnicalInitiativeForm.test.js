import { describe, it, expect, vi, beforeEach } from "vitest";
import { mount } from "@vue/test-utils";

// Mock del servicio para evitar llamadas HTTP reales.
const submitTechnicalInitiative = vi.fn();
vi.mock("@/services/SubmissionService", () => ({
  submissionService: {
    submitTechnicalInitiative: (...a) => submitTechnicalInitiative(...a),
    submitBusinessUseCase: vi.fn()
  }
}));

import TechnicalInitiativeForm from "../views/public/TechnicalInitiativeForm.vue";
import { technicalInitiativeSchema, requiredTechnicalFields } from "../schemas/technicalInitiativeSchema";

function mountForm() {
  return mount(TechnicalInitiativeForm, {
    global: { stubs: { NotificationBanner: { template: "<div />", methods: { show() {}, autoHide() {}, dismiss() {} } } } }
  });
}

describe("TechnicalInitiativeForm", () => {
  beforeEach(() => {
    submitTechnicalInitiative.mockReset();
    localStorage.clear();
  });

  it("renderiza una seccion por cada entrada del esquema", () => {
    const wrapper = mountForm();
    expect(wrapper.findAll(".section").length).toBe(technicalInitiativeSchema.length);
  });

  it("no envia cuando faltan obligatorios y marca errores", async () => {
    const wrapper = mountForm();
    await wrapper.find("form").trigger("submit.prevent");
    expect(submitTechnicalInitiative).not.toHaveBeenCalled();
    expect(wrapper.findAll(".field-error").length).toBe(requiredTechnicalFields.length);
  });

  it("envia cuando los obligatorios estan completos", async () => {
    submitTechnicalInitiative.mockResolvedValue({ submissionId: "TECH-1", type: "technical", createdAt: "x" });
    const wrapper = mountForm();
    // Rellena todos los obligatorios en el estado reactivo.
    for (const name of requiredTechnicalFields) {
      wrapper.vm.form[name] = "valor";
    }
    await wrapper.find("form").trigger("submit.prevent");
    await Promise.resolve();
    expect(submitTechnicalInitiative).toHaveBeenCalledTimes(1);
    const payload = submitTechnicalInitiative.mock.calls[0][0];
    expect(payload.nombre).toBe("valor");
  });
});