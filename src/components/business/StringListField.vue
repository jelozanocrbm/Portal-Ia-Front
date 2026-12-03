<template>
  <div class="string-list">
    <div v-for="(item, i) in items" :key="i" class="row">
      <input
        type="text"
        :id="`${field.name}-${i}`"
        :aria-label="`${field.itemLabel} ${i + 1}`"
        :placeholder="`${field.itemLabel} ${i + 1}`"
        :value="item"
        @input="update(i, $event.target.value)"
      />
      <button type="button" class="btn ghost-btn" @click="remove(i)">{{ field.removeLabel }}</button>
    </div>
    <button type="button" class="btn ghost-btn add" @click="add">{{ field.addLabel }}</button>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  field: { type: Object, required: true }
});
const emit = defineEmits(["update:modelValue"]);

// Acceso seguro: nunca se muta la prop, siempre se emite una copia.
const items = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []));

function update(i, value) {
  emit("update:modelValue", items.value.map((x, idx) => (idx === i ? value : x)));
}
function add() {
  emit("update:modelValue", [...items.value, ""]);
}
function remove(i) {
  emit("update:modelValue", items.value.filter((_, idx) => idx !== i));
}
</script>

<style scoped>
.string-list { display: flex; flex-direction: column; gap: 0.75rem; }
.row { display: flex; gap: 0.5rem; align-items: center; }
.row input { flex: 1; min-width: 0; }
.ghost-btn { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }
.add { align-self: flex-start; }
</style>
