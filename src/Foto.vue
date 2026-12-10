<script setup>
import { ref } from 'vue'
defineProps({ archivo: String, alt: String, completa: Boolean })
const falla = ref(false)
const base = import.meta.env.BASE_URL
</script>
<template>
  <div class="relative overflow-hidden grid place-items-center" :class="completa ? 'bg-white' : 'bg-petalo'">
    <img v-if="!falla" :src="`${base}fotos/${archivo}`" :alt="alt" @error="falla = true"
         class="h-full w-full transition duration-700 group-hover:scale-110"
         :class="completa ? 'absolute inset-0 object-contain' : 'object-cover'" />
    <span v-else class="p-4 text-center text-sm opacity-60">Pon aquí {{ archivo }}</span>
  </div>
</template>