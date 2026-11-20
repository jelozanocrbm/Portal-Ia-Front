<template>
  <div class="record-list">
    <fieldset v-for="(item, i) in items" :key="i" class="record">
      <legend>{{ field.itemTitle }} {{ i + 1 }}</legend>
      <div class="record-grid">
        <template v-for="f in field.itemFields" :key="f.name">
          <h4 v-if="f.type === 'heading'" class="record-heading c12">{{ f.label }}</h4>

          <div v-else class="rfield" :class="`c${f.col || 6}`">
            <label v-if="f.type !== 'radio-group'" class="rq" :for="fid(i, f)">
              {{ f.label }}
              <span v-if="isRequired(f)" class="req">*</span>
            </label>
            <span v-else :id="`${fid(i, f)}-label`" class="rq">{{ f.label }}</span>

            <select
              v-if="f.type === 'select'"
              :id="fid(i, f)"
              :value="getVal(item, f)"
              @change="setVal(i, f, $event.target.value)"
            >
              <option value="">Seleccione...</option>
              <option v-for="opt in f.options" :key="opt" :value="opt">{{ opt }}</option>
            </select>

            <div v-else-if="f.type === 'radio-group'" class="radios" role="radiogroup" :aria-labelledby="`${fid(i, f)}-label`">
              <label v-for="opt in f.options" :key="opt" class="radio">
                <input
                  type="radio"
                  :name="fid(i, f)"
                  :value="opt"
                  :checked="getVal(item, f) === opt"
                  @change="setVal(i, f, opt)"
                />
                {{ opt }}
              </label>
            </div>

            <textarea
              v-else-if="f.type === 'textarea'"
              :id="fid(i, f)"
              rows="2"
              :placeholder="f.placeholder"
              :value="getVal(item, f)"
              @input="setVal(i, f, $event.target.value)"
            ></textarea>

            <input
              v-else
              type="text"
              :id="fid(i, f)"
              :placeholder="f.placeholder"
              :value="getVal(item, f)"
              @input="setVal(i, f, $event.target.value)"
            />

            <p v-if="errors[`${field.name}.${i}.${f.name}`]" class="field-error">{{ errors[`${field.name}.${i}.${f.name}`] }}</p>
          </div>
        </template>
      </div>
      <button type="button" class="btn ghost-btn remove" @click="remove(i)">{{ field.removeLabel }}</button>
    </fieldset>

    <button type="button" class="btn ghost-btn add" @click="add">{{ field.addLabel }}</button>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { createEmptyRecord } from "@/utils/businessUseCaseModel";

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  field: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) }
});
const emit = defineEmits(["update:modelValue"]);

// Acceso seguro: nunca se muta la prop, siempre se emite una copia.
const items = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));

function fid(i, f) { return `${props.field.name}-${i}-${f.name}`; }
function isRequired(f) { return Array.isArray(props.field.requiredKeys) && props.field.requiredKeys.includes(f.name); }
function getVal(item, f) {
  const src = f.parent ? item?.[f.parent] : item;
  const v = src?.[f.name];
  return v === undefined || v === null ? "" : v;
}
function setVal(i, f, value) {
  const next = items.value.map((it, idx) => {
    if (idx !== i) return it;
    const copy = { ...(it ?? {}) };
    if (f.parent) copy[f.parent] = { ...(copy[f.parent] ?? {}), [f.name]: value };
    else copy[f.name] = value;
    return copy;
  });
  emit("update:modelValue", next);
}
function add() {
  emit("update:modelValue", [...items.value, createEmptyRecord(props.field.itemFields)]);
}
function remove(i) {
  emit("update:modelValue", items.value.filter((_, idx) => idx !== i));
}
</script>

<style scoped>
.record-list { display: flex; flex-direction: column; gap: 1rem; }
.record { border: 1px solid #e1e6f0; border-radius: 8px; padding: 0.9rem; margin: 0; background: #fbfbfe; }
.record legend { font-weight: 700; color: var(--coeia-primary); padding: 0 0.4rem; }
.record-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1.1rem 0.8rem; }
.c12 { grid-column: span 12; } .c6 { grid-column: span 6; }
.rfield { min-width: 0; }
.rq { font-weight: 600; display: block; margin-bottom: 0.45rem; font-size: 0.9rem; }
.req { color: var(--coeia-error); }
.record-heading { margin: 0.4rem 0 0; border-left: 4px solid var(--coeia-primary); padding-left: 0.6rem; font-size: 0.95rem; }
.radios { display: flex; gap: 0.8rem; }
.radio { display: flex; gap: 0.3rem; align-items: center; font-weight: 400; }
.radio input { width: auto; }
.ghost-btn { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }
.remove { margin-top: 0.8rem; }
.add { align-self: flex-start; }
@media (max-width: 800px) { .c6 { grid-column: span 12; } }
</style>
