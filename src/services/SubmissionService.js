// SubmissionService — envio publico de formularios.
import { http } from "./http";

export const submissionService = {
  /** @param {import("../types/models").BusinessUseCaseForm} form */
  submitBusinessUseCase(form) {
    return http.post("/submissions/business", form);
  },
  /** @param {import("../types/models").TechnicalInitiativeForm} form */
  submitTechnicalInitiative(form) {
    return http.post("/submissions/technical", form);
  }
};
