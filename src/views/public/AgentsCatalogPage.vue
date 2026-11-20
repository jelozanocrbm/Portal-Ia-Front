<template>
  <div class="container">
    <h1>Agentes de IA aprobados</h1>
    <p class="muted">Catálogo de herramientas de IA autorizadas por el CoE de Redeban y sus políticas de uso.</p>

    <div class="search">
      <input v-model.trim="query" type="search" placeholder="Buscar agente..." aria-label="Buscar agentes" />
    </div>

    <LoadingSpinner v-if="loading" />
    <p v-else-if="error" class="field-error">{{ error }}</p>

    <table v-else class="catalog">
      <thead>
        <tr>
          <th @click="sortBy('name')">Nombre</th>
          <th @click="sortBy('category')">Categoría</th>
          <th>Descripción</th>
          <th>Uso permitido</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="a in filtered" :key="a.name">
          <td>{{ a.name }}</td>
          <td>{{ a.category }}</td>
          <td>{{ a.description }}</td>
          <td>{{ a.allowedUsage }}</td>
        </tr>
        <tr v-if="filtered.length === 0">
          <td colspan="4" class="muted">Sin resultados.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { agentsCatalogService } from "@/services/AgentsCatalogService";

const agents = ref([]);
const loading = ref(false);
const error = ref("");
const query = ref("");
const sortField = ref("name");

const filtered = computed(() => {
  const q = query.value.toLowerCase();
  return agents.value
    .filter((a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q)
    )
    .slice()
    .sort((x, y) => String(x[sortField.value]).localeCompare(String(y[sortField.value])));
});

function sortBy(field) { sortField.value = field; }

onMounted(async () => {
  loading.value = true;
  try {
    agents.value = await agentsCatalogService.getCatalog();
  } catch (e) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.muted { color: var(--coeia-muted); }
.search input { width: 100%; padding: 0.7rem; border: 1px solid #cdd3dd; border-radius: 8px; margin: 1rem 0; font-size: 1rem; }
.catalog { width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--coeia-radius); overflow: hidden; box-shadow: var(--coeia-shadow); }
.catalog th, .catalog td { text-align: left; padding: 0.75rem; border-bottom: 1px solid #eef1f6; }
.catalog th { background: #eef2fb; color: var(--coeia-primary); cursor: pointer; }
</style>
