<template>
  <div class="container">
    <h1>Preguntas frecuentes</h1>
    <p class="muted">Resuelve tus dudas sobre el uso de IA en Redeban.</p>

    <div class="search">
      <input v-model.trim="query" type="search" placeholder="Buscar en las preguntas..." aria-label="Buscar FAQs" />
    </div>

    <LoadingSpinner v-if="store.loading" />
    <p v-else-if="store.error" class="field-error">{{ store.error }}</p>

    <template v-else>
      <p v-if="query && filtered.length === 0" class="muted">Sin resultados para "{{ query }}".</p>

      <!-- Resultados de busqueda (lista plana) -->
      <section v-if="query" class="results">
        <article v-for="faq in filtered" :key="faq.id" class="card faq-item">
          <h3 v-html="highlight(faq.question)"></h3>
          <p v-html="highlight(faq.answer)"></p>
        </article>
      </section>

      <!-- Vista por categorias (accordion) -->
      <section v-else>
        <div v-for="cat in store.categories" :key="cat.category" class="category">
          <button class="cat-header" @click="toggle(cat.category)" :aria-expanded="isOpen(cat.category)">
            <span>{{ cat.category }}</span>
            <span>{{ isOpen(cat.category) ? "-" : "+" }}</span>
          </button>
          <div v-show="isOpen(cat.category)" class="cat-body">
            <article v-for="faq in cat.items" :key="faq.id" class="faq-item">
              <h3>{{ faq.question }}</h3>
              <p>{{ faq.answer }}</p>
            </article>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { useFaqStore } from "@/stores/faqStore";
import { faqService } from "@/services/FAQService";

const store = useFaqStore();
const query = ref("");
const openCats = ref(new Set());

const filtered = computed(() => faqService.search(store.categories, query.value));

function toggle(cat) {
  const s = new Set(openCats.value);
  s.has(cat) ? s.delete(cat) : s.add(cat);
  openCats.value = s;
}
function isOpen(cat) { return openCats.value.has(cat); }

function highlight(text) {
  if (!query.value) return text;
  const safe = query.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`(${safe})`, "ig"), "<mark>$1</mark>");
}

onMounted(() => {
  store.load().then(() => {
    if (store.categories.length) openCats.value = new Set([store.categories[0].category]);
  });
});
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.muted { color: var(--coeia-muted); }
.search input { width: 100%; padding: 0.7rem; border: 1px solid #cdd3dd; border-radius: 8px; margin: 1rem 0; font-size: 1rem; }
.category { background: #fff; border: 1px solid #e1e6f0; border-radius: var(--coeia-radius); margin-bottom: 0.8rem; overflow: hidden; }
.cat-header { width: 100%; display: flex; justify-content: space-between; background: #eef2fb; border: none; padding: 1rem; font-weight: 700; font-size: 1.05rem; cursor: pointer; color: var(--coeia-primary); }
.cat-body { padding: 0.5rem 1rem 1rem; }
.faq-item { padding: 0.6rem 0; border-bottom: 1px solid #f0f2f7; }
.faq-item h3 { margin: 0 0 0.3rem; font-size: 1rem; }
:deep(mark) { background: #ffe9a8; }
</style>
