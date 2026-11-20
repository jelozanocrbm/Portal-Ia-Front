<template>
  <div>
    <h1>Gestión de FAQs</h1>
    <NotificationBanner ref="banner" />

    <form class="card editor" @submit.prevent="save">
      <h2>{{ editing ? "Editar FAQ" : "Nueva FAQ" }}</h2>
      <div class="form-group">
        <label for="category">Categoría</label>
        <input id="category" v-model.trim="draft.category" type="text" />
      </div>
      <div class="form-group">
        <label for="question">Pregunta</label>
        <input id="question" v-model.trim="draft.question" type="text" />
      </div>
      <div class="form-group">
        <label for="answer">Respuesta</label>
        <textarea id="answer" v-model.trim="draft.answer" rows="3"></textarea>
      </div>
      <div class="actions">
        <button class="btn" type="submit" :disabled="saving">{{ editing ? "Actualizar" : "Crear" }}</button>
        <button v-if="editing" class="btn ghost" type="button" @click="resetDraft">Cancelar</button>
      </div>
    </form>

    <LoadingSpinner v-if="loading" />
    <table v-else class="list">
      <thead>
        <tr><th>Categoría</th><th>Pregunta</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        <tr v-for="faq in faqs" :key="faq.id">
          <td>{{ faq.category }}</td>
          <td>{{ faq.question }}</td>
          <td class="row-actions">
            <button class="link" @click="openEdit(faq)">Editar</button>
            <button class="link danger" @click="remove(faq)">Eliminar</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { faqAdminService } from "@/services/AdminServices";

const faqs = ref([]);
const loading = ref(false);
const saving = ref(false);
const editing = ref(false);
const banner = ref(null);
const draft = reactive({ id: null, category: "", question: "", answer: "" });

function resetDraft() {
  Object.assign(draft, { id: null, category: "", question: "", answer: "" });
  editing.value = false;
}

async function loadFAQs() {
  loading.value = true;
  try {
    const data = await faqAdminService.getAll();
    faqs.value = data.flatMap((c) => c.items ?? [c]);
  } catch (e) {
    banner.value.show(`Error cargando FAQs: ${e.message}`, "error");
  } finally {
    loading.value = false;
  }
}

function openEdit(faq) {
  Object.assign(draft, faq);
  editing.value = true;
}

async function save() {
  if (!draft.category || !draft.question || !draft.answer) {
    banner.value.show("Complete todos los campos.", "warning");
    return;
  }
  saving.value = true;
  try {
    if (editing.value) {
      await faqAdminService.update(draft.id, { category: draft.category, question: draft.question, answer: draft.answer });
      banner.value.show("FAQ actualizada.", "success");
    } else {
      await faqAdminService.create({ category: draft.category, question: draft.question, answer: draft.answer });
      banner.value.show("FAQ creada.", "success");
    }
    resetDraft();
    await loadFAQs();
  } catch (e) {
    banner.value.show(`No se pudo guardar: ${e.message}`, "error");
  } finally {
    saving.value = false;
    banner.value.autoHide();
  }
}

async function remove(faq) {
  if (!confirm(`¿Eliminar la FAQ "${faq.question}"?`)) return;
  try {
    await faqAdminService.delete(faq.id);
    banner.value.show("FAQ eliminada.", "success");
    await loadFAQs();
  } catch (e) {
    banner.value.show(`No se pudo eliminar: ${e.message}`, "error");
  } finally {
    banner.value.autoHide();
  }
}

onMounted(loadFAQs);
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.editor { margin-bottom: 1.5rem; }
.actions { display: flex; gap: 0.6rem; }
.btn.ghost { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }
.list { width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--coeia-radius); overflow: hidden; box-shadow: var(--coeia-shadow); }
.list th, .list td { text-align: left; padding: 0.7rem; border-bottom: 1px solid #eef1f6; }
.list th { background: #eef2fb; color: var(--coeia-primary); }
.row-actions { display: flex; gap: 0.8rem; }
.link { background: none; border: none; color: var(--coeia-primary); cursor: pointer; text-decoration: underline; }
.link.danger { color: var(--coeia-error); }
</style>
