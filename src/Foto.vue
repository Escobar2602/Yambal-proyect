<script setup>
import { ref } from 'vue'
defineProps({ archivo: String, alt: String })
const falla = ref(false)
const base = import.meta.env.BASE_URL
</script>
<template>
  <div class="overflow-hidden bg-petalo grid place-items-center">
    <img v-if="!falla" :src="`${base}fotos/${archivo}`" :alt="alt" @error="falla = true"
         class="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
    <span v-else class="p-4 text-center text-sm opacity-60">Pon aquí {{ archivo }}</span>
  </div>
</template>
