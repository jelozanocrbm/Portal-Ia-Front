<template>
  <div class="spinner-wrap" role="status" aria-label="Cargando">
    <div class="spinner"></div>
    <span v-if="label" class="label">{{ label }}</span>
  </div>
</template>

<script setup>
defineProps({ label: { type: String, default: "Cargando..." } });
</script>

<style scoped>
.spinner-wrap { display: flex; flex-direction: column; align-items: center; gap: 0.6rem; padding: 2rem; }
.spinner { width: 38px; height: 38px; border: 4px solid #d7deef; border-top-color: var(--coeia-primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
.label { color: var(--coeia-muted); }
@keyframes spin { to { transform: rotate(360deg); } }
</style>
