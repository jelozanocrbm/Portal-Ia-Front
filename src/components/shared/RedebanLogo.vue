<template>
  <span class="rbn-logo">
    <img
      :src="src"
      alt="Redeban"
      class="rbn-img"
      :style="{ height: size * 2.4 + 'px' }"
    />
  </span>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  // 'color' = logo a color (fondo claro) | 'white' = logo blanco (fondo azul) | 'mono' = se usa el blanco
  variant: { type: String, default: "color" },
  size: { type: Number, default: 24 },
  monoColor: { type: String, default: "#FFFFFF" }
});

const base = import.meta.env.BASE_URL || "/";
const src = computed(() =>
  props.variant === "color"
    ? `${base}img/logo-redeban-color.png`
    : `${base}img/logo-redeban-blanco.png`
);
</script>

<style scoped>
.rbn-logo { display: inline-flex; align-items: center; line-height: 1; }
.rbn-img { display: block; width: auto; max-width: 100%; margin: -0.35em 0; }
</style>
