<template>
  <div class="container">
    <section class="card news">
      <h1>Noticias</h1>
      <LoadingSpinner v-if="loading" />
      <p v-else-if="error" class="error">{{ error }}</p>
      <p v-else-if="!items.length" class="muted">Aún no hay noticias publicadas.</p>
      <article v-for="n in items" :key="n.id" class="item">
        <h2>{{ n.title }}</h2>
        <time class="muted">{{ formatDate(n.publishedAt) }}</time>
        <p v-if="n.summary" class="summary">{{ n.summary }}</p>
        <p class="body">{{ n.body }}</p>
        <a v-if="n.link" :href="n.link" target="_blank" rel="noopener noreferrer">Ver más</a>
      </article>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { newsService } from "@/services/NewsService";

const items = ref([]);
const loading = ref(true);
const error = ref("");

const formatDate = (iso) => new Date(iso).toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" });

onMounted(async () => {
  try {
    items.value = await newsService.getAll();
  } catch {
    error.value = "No se pudieron cargar las noticias. Intente de nuevo más tarde.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.news { margin-top: 1.5rem; }
.news h1 { color: var(--rbn-azul); margin-top: 0; }
.item { border-top: 1px solid #e3e8f5; padding: 1rem 0; }
.item h2 { margin: 0 0 0.2rem; color: var(--rbn-azul); font-size: 1.15rem; }
.summary { font-weight: 600; }
.body { white-space: pre-line; }
.muted { color: var(--coeia-muted); }
.error { color: #b3261e; }
</style>
