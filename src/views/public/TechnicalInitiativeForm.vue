<template>
  <div class="container ti-form">
    <header class="ti-header card">
      <h1>Iniciativa técnica</h1>
      <p class="muted">
        Registro de iniciativas técnicas para análisis del Comité Técnico: viabilidad,
        valor, impactos, dependencias y riesgos. Los campos con <span class="req">*</span> son obligatorios.
      </p>
      <div class="progress-row">
        <strong>Avance</strong>
        <div class="progress"><div class="bar" :style="{ width: progress + '%' }"></div></div>
        <span class="pct">{{ progress }}%</span>
        <span class="saved">{{ savedLabel }}</span>
      </div>
    </header>

    <NotificationBanner ref="banner" />

    <form @submit.prevent="submitForm" novalidate>
      <section
        v-for="section in schema"
        :key="section.id"
        class="section card"
        :class="{ collapsed: !isOpen(section.id) }"
      >
        <button type="button" class="section-title" @click="toggle(section.id)" :aria-expanded="isOpen(section.id)">
          <h2>{{ section.title }}</h2>
          <span>{{ isOpen(section.id) ? "−" : "+" }}</span>
        </button>

        <div class="section-body">
          <p v-if="section.notice" class="notice">{{ section.notice }}</p>

          <div class="grid">
            <template v-for="field in section.fields" :key="field.name">
              <h3 v-if="field.group" class="sub c12">{{ field.group }}</h3>

              <div class="field" :class="colClass(field.col)">
                <label class="q" :for="field.name">
                  {{ field.label }}
                  <span v-if="field.required" class="req">*</span>
                </label>

                <!-- text / email / number / date -->
                <input
                  v-if="['text','email','number','date'].includes(field.type)"
                  :id="field.name"
                  :type="field.type"
                  :min="field.min"
                  :placeholder="field.placeholder"
                  v-model.trim="form[field.name]"
                />

                <!-- textarea -->
                <textarea
                  v-else-if="field.type === 'textarea'"
                  :id="field.name"
                  rows="3"
                  :placeholder="field.placeholder"
                  v-model.trim="form[field.name]"
                ></textarea>

                <!-- select -->
                <select v-else-if="field.type === 'select'" :id="field.name" v-model="form[field.name]">
                  <option value="">Seleccione...</option>
                  <option v-for="opt in field.options" :key="opt" :value="opt">{{ opt }}</option>
                </select>

                <!-- checkbox-group -->
                <div v-else-if="field.type === 'checkbox-group'" class="choices">
                  <label v-for="opt in field.options" :key="opt" class="choice">
                    <input type="checkbox" :value="opt" v-model="form[field.name]" />
                    {{ opt }}
                  </label>
                </div>

                <p v-if="errors[field.name]" class="field-error">{{ errors[field.name] }}</p>
              </div>
            </template>
          </div>
        </div>
      </section>

      <div class="actions card">
        <button type="button" class="btn ghost" @click="clearForm">Limpiar</button>
        <button type="button" class="btn ghost" @click="saveDraft">Guardar borrador</button>
        <button type="submit" class="btn" :disabled="submitting">
          {{ submitting ? "Enviando..." : "Enviar al Comité Técnico" }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch, onMounted } from "vue";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import { submissionService } from "@/services/SubmissionService";
import { technicalInitiativeSchema, requiredTechnicalFields } from "@/schemas/technicalInitiativeSchema";

const DRAFT_KEY = "coeia_iniciativa_tecnica_draft_v1";
const schema = technicalInitiativeSchema;

// Construye el estado inicial a partir del esquema (checkbox-group -> array).
function initForm() {
  const state = {};
  for (const section of schema) {
    for (const field of section.fields) {
      state[field.name] = field.type === "checkbox-group" ? [] : "";
    }
  }
  return state;
}

const form = reactive(initForm());
const errors = ref({});
const submitting = ref(false);
const banner = ref(null);
const savedLabel = ref("Sin guardar");
const openSections = ref(new Set(schema.map((s) => s.id))); // todas abiertas al inicio

// --- Progreso: % de campos con valor ---
const allFields = schema.flatMap((s) => s.fields);
const progress = computed(() => {
  const total = allFields.length;
  const done = allFields.filter((f) => {
    const v = form[f.name];
    return Array.isArray(v) ? v.length > 0 : String(v ?? "").trim() !== "";
  }).length;
  return total ? Math.round((done / total) * 100) : 0;
});

function colClass(col) { return `c${col || 12}`; }
function isOpen(id) { return openSections.value.has(id); }
function toggle(id) {
  const s = new Set(openSections.value);
  s.has(id) ? s.delete(id) : s.add(id);
  openSections.value = s;
}

// --- Borrador en localStorage ---
function saveDraft() {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  savedLabel.value = "Guardado " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}
function restoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) Object.assign(form, JSON.parse(raw));
  } catch { /* ignora borrador corrupto */ }
}
function clearForm() {
  if (!confirm("¿Desea borrar toda la información del formulario?")) return;
  Object.assign(form, initForm());
  errors.value = {};
  localStorage.removeItem(DRAFT_KEY);
  savedLabel.value = "Sin guardar";
}

watch(form, () => { savedLabel.value = "Cambios sin guardar"; }, { deep: true });

// --- Validacion de obligatorios ---
function validateRequired() {
  const errs = {};
  for (const name of requiredTechnicalFields) {
    const v = form[name];
    const empty = Array.isArray(v) ? v.length === 0 : String(v ?? "").trim() === "";
    if (empty) errs[name] = "Este campo es obligatorio.";
  }
  return errs;
}

async function submitForm() {
  const errs = validateRequired();
  errors.value = errs;
  if (Object.keys(errs).length) {
    banner.value.show("Revise los campos obligatorios marcados.", "warning");
    banner.value.autoHide();
    // Abre todas las secciones para que el usuario vea los errores
    openSections.value = new Set(schema.map((s) => s.id));
    return;
  }
  submitting.value = true;
  try {
    const res = await submissionService.submitTechnicalInitiative({ ...form });
    banner.value.show(`Solicitud enviada. Número de radicado: ${res.submissionId}`, "success");
    Object.assign(form, initForm());
    errors.value = {};
    localStorage.removeItem(DRAFT_KEY);
    savedLabel.value = "Sin guardar";
  } catch (e) {
    banner.value.show(`No se pudo enviar la solicitud: ${e.message}`, "error");
  } finally {
    submitting.value = false;
    banner.value.autoHide(6000);
  }
}

onMounted(restoreDraft);
</script>

<style scoped>
.ti-header h1 { color: var(--coeia-primary); margin-top: 0; }
.muted { color: var(--coeia-muted); }
.req { color: var(--coeia-error); }

.progress-row { display: flex; align-items: center; gap: 0.75rem; margin-top: 1rem; }
.progress { flex: 1; height: 10px; background: #e8eaf0; border-radius: 99px; overflow: hidden; }
.progress .bar { height: 100%; background: linear-gradient(90deg, var(--coeia-primary), #06b6d4); transition: width .25s; }
.pct { font-weight: 700; color: var(--coeia-primary); }
.saved { font-size: 0.8rem; color: var(--coeia-muted); }

.section { padding: 0; overflow: hidden; margin-bottom: 1rem; }
.section-title { width: 100%; display: flex; justify-content: space-between; align-items: center; background: #fbfbfe; border: none; border-bottom: 1px solid #e1e6f0; padding: 1rem 1.3rem; cursor: pointer; }
.section-title h2 { font-size: 1.05rem; margin: 0; color: var(--coeia-primary); }
.section-body { padding: 1.3rem; }
.section.collapsed .section-body { display: none; }

.grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1.25rem; }
.c12 { grid-column: span 12; } .c8 { grid-column: span 8; } .c6 { grid-column: span 6; }
.c4 { grid-column: span 4; } .c3 { grid-column: span 3; }
.field { min-width: 0; }
.q { font-weight: 600; display: block; margin-bottom: 0.5rem; }
.sub { margin: 0.5rem 0 0; border-left: 4px solid var(--coeia-primary); padding-left: 0.6rem; font-size: 0.95rem; color: var(--coeia-text); }
.notice { padding: 0.75rem 0.9rem; border-radius: 8px; background: #ecfeff; border: 1px solid #a5f3fc; color: #155e75; margin-bottom: 1rem; }

.choices { display: flex; flex-wrap: wrap; gap: 0.5rem 0.9rem; }
.choice { display: flex; gap: 0.4rem; align-items: center; font-weight: 400; background: #f8f9fc; border: 1px solid #e1e6f0; padding: 0.5rem 0.6rem; border-radius: 8px; }
.choice input { width: auto; }

.actions { display: flex; justify-content: flex-end; gap: 0.6rem; position: sticky; bottom: 0; }
.btn.ghost { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }

@media (max-width: 800px) {
  .c8, .c6, .c4, .c3 { grid-column: span 12; }
}
</style>
