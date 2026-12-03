import { defineStore } from "pinia";
import { faqService } from "@/services/FAQService";

export const useFaqStore = defineStore("faq", {
  state: () => ({
    categories: /** @type {import("@/types/models").FAQCategory[]} */ ([]),
    loading: false,
    error: ""
  }),
  getters: {
    allItems: (state) => state.categories.flatMap((c) => c.items)
  },
  actions: {
    async load() {
      this.loading = true;
      this.error = "";
      try {
        this.categories = await faqService.getAll();
      } catch (e) {
        this.error = e.message;
      } finally {
        this.loading = false;
      }
    }
  }
});
