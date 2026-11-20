// FAQService — lectura publica de FAQs + busqueda en memoria.
import { http } from "./http";

export const faqService = {
  /** @returns {Promise<import("../types/models").FAQCategory[]>} */
  getAll() {
    return http.get("/faqs");
  },
  /**
   * Busqueda client-side (sin llamada extra a la API).
   * @param {import("../types/models").FAQCategory[]} categories
   * @param {string} query
   * @returns {import("../types/models").FAQ[]}
   */
  search(categories, query) {
    const q = query.trim().toLowerCase();
    if (!q) return categories.flatMap((c) => c.items);
    return categories
      .flatMap((c) => c.items)
      .filter(
        (f) =>
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q)
      );
  }
};
