<template>
  <div class="container buc-form">
    <header class="buc-header card">
      <h1>Ficha de Caso de Uso de IA</h1>
      <p class="muted">
        Complete esta ficha con información suficiente para evaluar la viabilidad,
        el valor esperado y los riesgos asociados al caso de uso. Los campos con
        <span class="req">*</span> son obligatorios.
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
          <span>{{ isOpen(section.id) ? "-" : "+" }}</span>
        </button>

        <div class="section-body">
          <p v-if="section.notice" class="notice">{{ section.notice }}</p>

          <div class="grid">
            <template v-for="field in section.fields" :key="field.name">
              <h3 v-if="field.group" class="sub c12">{{ field.group }}</h3>

              <!-- Matriz de riesgos (seccion 7) -->
              <div v-if="field.type === 'risk-matrix'" class="field c12">
                <label class="q">{{ field.label }}</label>
                <div class="table-wrap">
                  <table class="matrix">
                    <thead>
                      <tr><th>Tipo de riesgo</th><th>Nivel</th><th>Descripción</th><th>Control propuesto</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="risk in riskTypes" :key="risk">
                        <td>{{ risk }}</td>
                        <td>
                          <select :aria-label="`Nivel de ${risk}`" :value="riskVal(risk, 'nivel')" @change="setRisk(risk, 'nivel', $event.target.value)">
                            <option value="">-</option>
                            <option v-for="lvl in riskLevels" :key="lvl" :value="lvl">{{ lvl }}</option>
                          </select>
                        </td>
                        <td><input type="text" :aria-label="`Descripción de ${risk}`" :value="riskVal(risk, 'descripcion')" @input="setRisk(risk, 'descripcion', $event.target.value)" /></td>
                        <td><input type="text" :aria-label="`Control propuesto de ${risk}`" :value="riskVal(risk, 'control')" @input="setRisk(risk, 'control', $event.target.value)" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Tabla de revisiones y aprobaciones (seccion 7) -->
              <div v-else-if="field.type === 'approval-table'" class="field c12">
                <label class="q">{{ field.label }}</label>
                <div class="table-wrap">
                  <table class="matrix">
                    <thead><tr><th>Campo</th><th>Sí</th><th>No</th></tr></thead>
                    <tbody>
                      <tr v-for="item in approvalItems" :key="item">
                        <td>{{ item }}</td>
                        <td class="center"><input type="radio" :name="'ap-' + item" :aria-label="`${item}: Sí`" value="Sí" :checked="approvalVal(item) === 'Sí'" @change="setApproval(item, 'Sí')" /></td>
                        <td class="center"><input type="radio" :name="'ap-' + item" :aria-label="`${item}: No`" value="No" :checked="approvalVal(item) === 'No'" @change="setApproval(item, 'No')" /></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- Campos estandar -->
              <div v-else class="field" :class="colClass(field.col)">
                <label v-if="!['radio','string-list','record-list'].includes(field.type)" class="q" :for="field.name">
                  {{ field.label }}
                  <span v-if="field.required" class="req">*</span>
                </label>
                <span v-else :id="field.name + '-label'" class="q">
                  {{ field.label }}
                  <span v-if="field.required" class="req">*</span>
                </span>

                <input
                  v-if="['text','email','number','date'].includes(field.type)"
                  :id="field.name"
                  :type="field.type"
                  :min="field.min"
                  :placeholder="field.placeholder"
                  v-model.trim="form[field.name]"
                />

                <input
                  v-else-if="field.type === 'currency'"
                  :id="field.name"
                  type="text"
                  inputmode="decimal"
                  :placeholder="field.placeholder"
                  :value="copFocus === field.name ? form[field.name] : formatCop(form[field.name])"
                  @focus="copFocus = field.name"
                  @blur="copFocus = ''"
                  @input="onCopInput(field.name, $event)"
                />

                <textarea
                  v-else-if="field.type === 'textarea'"
                  :id="field.name"
                  rows="3"
                  :placeholder="field.placeholder"
                  v-model.trim="form[field.name]"
                ></textarea>

                <select v-else-if="field.type === 'select' || field.type === 'impacted-element'" :id="field.name" v-model="form[field.name]">
                  <option value="">Seleccione...</option>
                  <option v-for="opt in field.options" :key="opt" :value="opt">{{ opt }}</option>
                </select>

                <div v-else-if="field.type === 'radio'" class="choices" role="radiogroup" :aria-labelledby="field.name + '-label'">
                  <label v-for="opt in field.options" :key="opt" class="choice">
                    <input type="radio" :name="field.name" :value="opt" v-model="form[field.name]" />
                    {{ opt }}
                  </label>
                </div>

                <div v-else-if="field.type === 'checkbox-group'" class="choices">
                  <label v-for="opt in field.options" :key="opt" class="choice">
                    <input type="checkbox" :value="opt" v-model="form[field.name]" />
                    {{ opt }}
                  </label>
                </div>

                <div v-else-if="field.type === 'string-list'" role="group" :aria-labelledby="field.name + '-label'">
                  <StringListField v-model="form[field.name]" :field="field" />
                </div>

                <div v-else-if="field.type === 'record-list'" role="group" :aria-labelledby="field.name + '-label'">
                  <RecordListField v-model="form[field.name]" :field="field" :errors="errors" />
                </div>

                <input
                  v-else-if="field.type === 'readonly-computed'"
                  :id="field.name"
                  type="text"
                  class="readonly"
                  readonly
                  aria-readonly="true"
                  :value="riesgoTotal"
                />

                <p v-if="field.help" class="help">{{ field.help }}</p>
                <p v-if="form.legado?.[field.name] && isBlankValue(form[field.name])" class="help legacy">
                  Valor anterior: {{ form.legado[field.name] }}
                </p>
                <p v-if="errors[field.name]" class="field-error">{{ errors[field.name] }}</p>
              </div>

              <!-- Bloque dinamico del elemento impactado (seccion 2) -->
              <div v-if="field.type === 'impacted-element' && elementFields.length" class="element-block c12">
                <h3 class="sub">Detalle: {{ form.procesoImpactado }}</h3>
                <div class="grid">
                  <div v-for="cf in elementFields" :key="form.procesoImpactado + '-' + cf.name" class="field" :class="cf.type === 'textarea' ? 'c12' : 'c6'">
                    <label class="q" :for="'det-' + cf.name">
                      {{ cf.label }}
                      <span v-if="cf.required" class="req">*</span>
                    </label>
                    <select v-if="cf.type === 'select'" :id="'det-' + cf.name" v-model="form.detalleElemento[form.procesoImpactado][cf.name]">
                      <option value="">Seleccione...</option>
                      <option v-for="opt in cf.options" :key="opt" :value="opt">{{ opt }}</option>
                    </select>
                    <textarea
                      v-else-if="cf.type === 'textarea'"
                      :id="'det-' + cf.name"
                      rows="2"
                      v-model.trim="form.detalleElemento[form.procesoImpactado][cf.name]"
                    ></textarea>
                    <input
                      v-else
                      :id="'det-' + cf.name"
                      :type="cf.type"
                      :min="cf.min"
                      :max="cf.max"
                      :step="cf.step"
                      v-model.trim="form.detalleElemento[form.procesoImpactado][cf.name]"
                    />
                    <p v-if="errors['detalleElemento.' + cf.name]" class="field-error">{{ errors["detalleElemento." + cf.name] }}</p>
                  </div>
                </div>
              </div>
            </template>
          </div>
        </div>
      </section>

      <div class="actions card">
        <button type="button" class="btn ghost" @click="clearForm">Limpiar</button>
        <button type="button" class="btn ghost" @click="saveDraft">Guardar borrador</button>
        <button type="submit" class="btn" :disabled="submitting">
          {{ submitting ? "Enviando..." : "Enviar caso de uso" }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch, onMounted, nextTick } from "vue";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import StringListField from "@/components/business/StringListField.vue";
import RecordListField from "@/components/business/RecordListField.vue";
import { submissionService } from "@/services/SubmissionService";
import { businessUseCaseSchema, riskTypes, riskLevels, approvalItems, SCHEMA_VERSION } from "@/schemas/businessUseCaseSchema";
import { ELEMENTOS_IMPACTADOS, IMPACTED_ELEMENT_FIELDS } from "@/schemas/catalogs";
import {
  createInitialState, normalizeDraft, computeRiskTotal, computeProgress,
  validateBusiness, buildSubmissionPayload, formatCop, parseCop
} from "@/utils/businessUseCaseModel";

const DRAFT_KEY = "coeia_caso_uso_draft_v1";
const schema = businessUseCaseSchema;

const form = reactive(createInitialState());
const errors = ref({});
const submitting = ref(false);
const banner = ref(null);
const savedLabel = ref("Sin guardar");
const copFocus = ref("");
const openSections = ref(new Set(schema.map((s) => s.id)));

const progress = computed(() => computeProgress(form));
const riesgoTotal = computed(() => computeRiskTotal(form.matrizRiesgos));
const elementFields = computed(() =>
  ELEMENTOS_IMPACTADOS.includes(form.procesoImpactado) ? IMPACTED_ELEMENT_FIELDS[form.procesoImpactado] : []
);

// Riesgo total: siempre derivado de la matriz (solo lectura para el usuario).
watch(riesgoTotal, (v) => { form.riesgoTotal = v; }, { immediate: true });

function colClass(col) { return `c${col || 12}`; }
function isOpen(id) { return openSections.value.has(id); }
function toggle(id) {
  const s = new Set(openSections.value);
  s.has(id) ? s.delete(id) : s.add(id);
  openSections.value = s;
}
function isBlankValue(v) { return Array.isArray(v) ? v.length === 0 : String(v ?? "").trim() === ""; }

// Accesos seguros a la matriz de riesgos y aprobaciones.
function riskVal(risk, k) { return form.matrizRiesgos?.[risk]?.[k] ?? ""; }
function setRisk(risk, k, value) {
  if (!form.matrizRiesgos) form.matrizRiesgos = {};
  if (!form.matrizRiesgos[risk]) form.matrizRiesgos[risk] = { nivel: "", descripcion: "", control: "" };
  form.matrizRiesgos[risk][k] = value;
}
function approvalVal(item) { return form.aprobaciones?.[item] ?? ""; }
function setApproval(item, value) {
  if (!form.aprobaciones) form.aprobaciones = {};
  form.aprobaciones[item] = value;
}

// Moneda: el estado guarda el número limpio; el formato solo se aplica al mostrar.
function onCopInput(name, event) {
  const raw = event.target.value;
  let v = parseCop(raw);
  if (v !== "" && /[.,]\s*$/.test(raw) && !v.includes(".")) v += ".";
  form[name] = v;
}

function saveDraft() {
  const data = { ...form, riesgoTotal: computeRiskTotal(form.matrizRiesgos), schemaVersion: SCHEMA_VERSION };
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
  savedLabel.value = "Guardado " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}
function restoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    // normalizeDraft migra borradores antiguos (strings, "Si", claves sin tilde, matriz incompleta) y nunca lanza.
    Object.assign(form, normalizeDraft(JSON.parse(raw)));
    // El watch profundo se dispara de forma asíncrona; se restablece la etiqueta tras él.
    nextTick(() => { savedLabel.value = "Guardado"; });
  } catch { /* ignora borrador corrupto */ }
}
function clearForm() {
  if (!confirm("¿Desea borrar toda la información del formulario?")) return;
  Object.assign(form, createInitialState());
  errors.value = {};
  localStorage.removeItem(DRAFT_KEY);
  savedLabel.value = "Sin guardar";
}

watch(form, () => { savedLabel.value = "Cambios sin guardar"; }, { deep: true });

async function submitForm() {
  const errs = validateBusiness(form);
  errors.value = errs;
  if (Object.keys(errs).length) {
    banner.value.show("Revise los campos obligatorios marcados.", "warning");
    banner.value.autoHide();
    openSections.value = new Set(schema.map((s) => s.id));
    return;
  }
  submitting.value = true;
  try {
    const res = await submissionService.submitBusinessUseCase(buildSubmissionPayload(form));
    banner.value.show(`Caso de uso enviado. Número de radicado: ${res.submissionId}`, "success");
    Object.assign(form, createInitialState());
    errors.value = {};
    localStorage.removeItem(DRAFT_KEY);
    savedLabel.value = "Sin guardar";
  } catch (e) {
    banner.value.show(`No se pudo enviar el caso de uso: ${e.message}`, "error");
  } finally {
    submitting.value = false;
    banner.value.autoHide(6000);
  }
}

onMounted(restoreDraft);
</script>

<style scoped>
.buc-header h1 { color: var(--coeia-primary); margin-top: 0; }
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
.help { margin: 0.3rem 0 0; font-size: 0.8rem; color: var(--coeia-muted); }
.help.legacy { color: #92400e; }
.readonly { background: #f1f3f9; cursor: not-allowed; font-weight: 700; }
.element-block { border: 1px solid #e1e6f0; border-radius: 8px; padding: 1rem; background: #fbfbfe; }
.sub { margin: 0.5rem 0 0; border-left: 4px solid var(--coeia-primary); padding-left: 0.6rem; font-size: 0.95rem; }
.element-block .sub { margin: 0 0 0.8rem; }
.notice { padding: 0.75rem 0.9rem; border-radius: 8px; background: #ecfeff; border: 1px solid #a5f3fc; color: #155e75; margin-bottom: 1rem; }

.choices { display: flex; flex-wrap: wrap; gap: 0.5rem 0.9rem; }
.choice { display: flex; gap: 0.4rem; align-items: center; font-weight: 400; background: #f8f9fc; border: 1px solid #e1e6f0; padding: 0.5rem 0.6rem; border-radius: 8px; }
.choice input { width: auto; }

.table-wrap { overflow-x: auto; }
.matrix { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
.matrix th, .matrix td { border: 1px solid #e1e6f0; padding: 0.6rem; text-align: left; }
.matrix th { background: #eef2fb; color: var(--coeia-primary); }
.matrix td.center { text-align: center; }
.matrix input[type="text"] { width: 100%; }
.matrix td input[type="text"], .matrix td select { min-height: 42px; padding: 0.5rem 0.6rem; font-size: 0.9rem; }

.actions { display: flex; justify-content: flex-end; gap: 0.6rem; position: sticky; bottom: 0; }
.btn.ghost { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }

@media (max-width: 800px) {
  .c8, .c6, .c4, .c3 { grid-column: span 12; }
}
</style>
