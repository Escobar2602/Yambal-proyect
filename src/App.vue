<script setup>
import { ref, computed } from 'vue'
import { tienda, productos } from './productos'
import Foto from './Foto.vue'

const categorias = ['Todo', ...new Set(productos.map(p => p.categoria))]
const activa = ref('Todo')
const visibles = computed(() => productos.filter(p => activa.value === 'Todo' || p.categoria === activa.value))
const detalle = ref(null)
const pedido = ref([])

const precio = v => v ? new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v) : 'Consultar precio'
const alternar = p => pedido.value = pedido.value.includes(p) ? pedido.value.filter(x => x !== p) : [...pedido.value, p]
const enlace = computed(() => {
  const lista = pedido.value.map(p => `- ${p.nombre}`).join('\n')
  const texto = lista ? `Hola, quiero pedir:\n${lista}` : 'Hola, vi tu catálogo y quiero información'
  return `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(texto)}`
})
</script>

<template>
  <header class="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 md:grid-cols-2">
    <div>
      <h1 class="entra font-titulo text-6xl leading-none md:text-8xl">Belleza que se elige contigo</h1>
      <p class="entra mt-6 text-lg" style="animation-delay:.2s">Productos Yanbal con la asesoría de {{ tienda.nombre }}.
      </p>
      <a href="#catalogo"
        class="entra mt-8 inline-block rounded-full bg-ciruela px-8 py-4 text-nube transition hover:scale-105 hover:bg-frambuesa"
        style="animation-delay:.4s">Ver productos</a>
    </div>
    <div class="entra" style="animation-delay:.3s">
      <Foto :archivo="tienda.fotoPortada" alt="Portada" class="arco mx-auto aspect-[3/4] w-full max-w-sm rounded-3xl" />
    </div>
  </header>

  <div class="overflow-hidden bg-frambuesa py-4 text-nube" aria-hidden="true">
    <div class="cinta flex w-max font-titulo text-3xl">
      <span v-for="n in 2" :key="n" class="flex">
        <span v-for="c in [...categorias.slice(1), ...categorias.slice(1)]" class="px-8">{{ c }}</span>
      </span>
    </div>
  </div>

  <main id="catalogo" class="mx-auto max-w-6xl px-6 py-20">
    <h2 v-reveal class="font-titulo text-5xl">Catálogo</h2>
    <nav class="my-8 flex flex-wrap gap-2">
      <button v-for="c in categorias" :key="c" @click="activa = c"
        class="rounded-full border border-ciruela/20 px-5 py-2 transition"
        :class="activa === c ? 'bg-ciruela text-nube' : 'hover:bg-petalo'">{{ c }}</button>
    </nav>

    <TransitionGroup name="lista" tag="div" class="relative grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3">
      <article v-for="p in visibles" :key="p.id">
        <div v-reveal>
          <button class="group block w-full" @click="detalle = p" :aria-label="`Ver ${p.nombre}`">
            <Foto :archivo="p.foto" :alt="p.nombre" class="aspect-[3/4] rounded-3xl"
              :class="p.id === 5 ? '!object-contain !bg-white [&_img]:!object-contain' : ''" />
          </button>
          <h3 class="mt-3 font-titulo text-2xl">{{ p.nombre }}</h3>
          <p class="my-1 line-clamp-3 text-sm opacity-80">{{ p.detalle }}</p>

          <p class="text-sm">{{ precio(p.precio) }}</p>
          <button @click="alternar(p)"
            class="mt-2 rounded-full px-4 py-2 text-sm font-semibold transition active:scale-90"
            :class="pedido.includes(p) ? 'bg-frambuesa text-nube' : 'bg-petalo'">
            {{ pedido.includes(p) ? 'Agregado ✓' : 'Agregar' }}
          </button>
        </div>
      </article>
    </TransitionGroup>
  </main>

  <footer class="bg-ciruela px-6 pb-28 pt-16 text-center text-nube">
    <p v-reveal class="font-titulo text-4xl">¿Te ayudo a elegir?</p>
    <p class="mt-3">{{ tienda.nombre }}, venta de productos Yanbal</p>
  </footer>

  <a v-if="tienda.whatsapp" :href="enlace" target="_blank" rel="noopener"
    class="fixed bottom-5 right-5 z-20 rounded-full bg-[#0b7a43] px-6 py-4 font-semibold text-white shadow-xl transition hover:scale-105">
    {{ pedido.length ? `Enviar pedido (${pedido.length})` : 'Escríbeme por WhatsApp' }}
  </a>

  <Transition name="modal">
    <div v-if="detalle" class="fixed inset-0 z-30 grid place-items-center bg-ciruela/70 p-5"
      @click.self="detalle = null">
      <div class="max-h-full w-full max-w-sm overflow-auto rounded-3xl bg-nube p-5">
        <Foto :key="detalle.id" :archivo="detalle.foto" :alt="detalle.nombre" class="aspect-square rounded-2xl" />
        <h3 class="mt-4 font-titulo text-3xl">{{ detalle.nombre }}</h3>
        <p class="my-2">{{ detalle.detalle }}</p>
        <p class="mb-2 text-sm"><strong>Para quién:</strong> {{ detalle.para }}</p>
        <p class="font-semibold">{{ precio(detalle.precio) }}</p> <button
          class="mt-4 w-full rounded-full bg-ciruela py-3 text-nube" @click="detalle = null">Cerrar</button>
      </div>
    </div>
  </Transition>
</template>
