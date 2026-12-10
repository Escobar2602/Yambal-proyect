<script setup>
import { ref, computed, watch } from 'vue'
import { tienda, productos } from './productos'
import Foto from './Foto.vue'

const categorias = ['Todo', ...new Set(productos.map(p => p.categoria))]
const activa = ref('Todo')
const visibles = computed(() => productos.filter(p => activa.value === 'Todo' || p.categoria === activa.value))
const detalle = ref(null)

const leer = () => {
  try { return JSON.parse(localStorage.getItem('carrito')) || {} } catch { return {} }
}
const carrito = ref(leer())
const abierto = ref(false)
const cliente = ref('')
watch(carrito, v => {
  try { localStorage.setItem('carrito', JSON.stringify(v)) } catch {}
}, { deep: true })

// Los agotados no entran en el pedido
const items = computed(() => productos
  .filter(p => carrito.value[p.id] && !p.agotado)
  .map(p => ({ ...p, cantidad: carrito.value[p.id] })))
const unidades = computed(() => items.value.reduce((s, p) => s + p.cantidad, 0))
const total = computed(() => items.value.reduce((s, p) => s + p.precio * p.cantidad, 0))

const cambiar = (id, n) => {
  const cantidad = (carrito.value[id] || 0) + n
  if (cantidad > 0) carrito.value[id] = cantidad
  else delete carrito.value[id]
}
const vaciar = () => carrito.value = {}

const precio = v => v ? new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v) : 'Consultar precio'

const whatsapp = texto => `https://wa.me/${tienda.whatsapp}?text=${encodeURIComponent(texto)}`
const saludo = whatsapp('Hola, vi tu catálogo y quiero información')
const enlacePedido = computed(() => {
  const lista = items.value.map(p => `- ${p.cantidad} x ${p.nombre}: ${precio(p.precio * p.cantidad)}`).join('\n')
  const quien = cliente.value.trim() ? `, soy ${cliente.value.trim()}` : ''
  return whatsapp(`Hola${quien}. Quiero hacer este pedido:\n${lista}\n\nTotal: ${precio(total.value)}`)
})
</script>

<template>
  <header class="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-6 py-12 md:grid-cols-2">
    <div>
      <h1 class="entra font-titulo text-6xl leading-none md:text-8xl">Belleza que se elige contigo</h1>
      <p class="entra mt-6 text-lg" style="animation-delay:.2s">Productos Yanbal con la asesoría de {{ tienda.nombre }}.</p>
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
          <button class="group relative block w-full" @click="detalle = p" :aria-label="`Ver ${p.nombre}`">
            <Foto :archivo="p.foto" :alt="p.nombre" :completa="p.id === 5" class="aspect-[3/4] rounded-3xl"
              :class="p.agotado ? 'opacity-50 grayscale' : ''" />
            <span v-if="p.agotado"
              class="absolute left-3 top-3 rounded-full bg-ciruela px-4 py-1 text-sm font-semibold text-nube">Agotado</span>
          </button>
          <h3 class="mt-3 font-titulo text-2xl">{{ p.nombre }}</h3>
          <p class="my-1 line-clamp-3 text-sm opacity-80">{{ p.detalle }}</p>
          <p class="text-sm">{{ precio(p.precio) }}</p>

          <button v-if="p.agotado" disabled
            class="mt-2 rounded-full bg-petalo px-4 py-2 text-sm font-semibold opacity-50">Agotado</button>
          <button v-else-if="!carrito[p.id]" @click="cambiar(p.id, 1)"
            class="mt-2 rounded-full bg-petalo px-4 py-2 text-sm font-semibold transition active:scale-90">Agregar</button>
          <div v-else class="mt-2 inline-flex items-center gap-3 rounded-full bg-frambuesa px-2 py-1 text-nube">
            <button class="h-8 w-8 text-xl" aria-label="Quitar uno" @click="cambiar(p.id, -1)">−</button>
            <span class="font-semibold">{{ carrito[p.id] }}</span>
            <button class="h-8 w-8 text-xl" aria-label="Agregar uno" @click="cambiar(p.id, 1)">+</button>
          </div>
        </div>
      </article>
    </TransitionGroup>
  </main>

  <footer class="bg-ciruela px-6 pb-28 pt-16 text-center text-nube">
    <p v-reveal class="font-titulo text-4xl">¿Te ayudo a elegir?</p>
    <p class="mt-3">{{ tienda.nombre }}, venta de productos Yanbal</p>
  </footer>

  <button v-if="unidades" @click="abierto = true"
    class="fixed bottom-5 right-5 z-20 rounded-full bg-ciruela px-6 py-4 font-semibold text-nube shadow-xl transition hover:scale-105">
    🛒 Ver carrito ({{ unidades }})
  </button>
  <a v-else :href="saludo" target="_blank" rel="noopener"
    class="fixed bottom-5 right-5 z-20 rounded-full bg-[#0b7a43] px-6 py-4 font-semibold text-white shadow-xl transition hover:scale-105">
    Escríbeme por WhatsApp
  </a>

  <Transition name="modal">
    <div v-if="abierto" class="fixed inset-0 z-40 flex justify-end bg-ciruela/70" @click.self="abierto = false">
      <aside class="h-full w-full max-w-sm overflow-auto bg-nube p-5">
        <div class="flex items-center justify-between">
          <h3 class="font-titulo text-3xl">Tu carrito</h3>
          <button class="rounded-full bg-petalo px-4 py-2 text-sm" @click="abierto = false">Cerrar</button>
        </div>

        <p v-if="!items.length" class="mt-6">Todavía no has agregado productos.</p>

        <template v-else>
          <ul class="mt-4 divide-y divide-ciruela/10">
            <li v-for="p in items" :key="p.id" class="flex items-center justify-between gap-3 py-3">
              <div>
                <p class="font-semibold">{{ p.nombre }}</p>
                <p class="text-sm opacity-70">{{ precio(p.precio * p.cantidad) }}</p>
              </div>
              <div class="flex shrink-0 items-center gap-2 rounded-full bg-petalo px-2">
                <button class="h-9 w-8 text-xl" aria-label="Quitar uno" @click="cambiar(p.id, -1)">−</button>
                <span>{{ p.cantidad }}</span>
                <button class="h-9 w-8 text-xl" aria-label="Agregar uno" @click="cambiar(p.id, 1)">+</button>
              </div>
            </li>
          </ul>

          <p class="mt-4 flex justify-between text-lg font-semibold">
            <span>Total</span><span>{{ precio(total) }}</span>
          </p>
          <input v-model="cliente" placeholder="Tu nombre"
            class="mt-4 w-full rounded-full border border-ciruela/20 px-5 py-3" />
          <a :href="enlacePedido" target="_blank" rel="noopener"
            class="mt-3 block w-full rounded-full bg-[#0b7a43] py-4 text-center font-semibold text-white">
            Enviar pedido por WhatsApp
          </a>
          <button class="mt-3 w-full py-2 text-sm underline" @click="vaciar">Vaciar carrito</button>
        </template>
      </aside>
    </div>
  </Transition>

  <Transition name="modal">
    <div v-if="detalle" class="fixed inset-0 z-30 grid place-items-center bg-ciruela/70 p-5"
      @click.self="detalle = null">
      <div class="max-h-full w-full max-w-sm overflow-auto rounded-3xl bg-nube p-5">
        <Foto :key="detalle.id" :archivo="detalle.foto" :alt="detalle.nombre" :completa="detalle.id === 5"
          class="aspect-square rounded-2xl" />
        <h3 class="mt-4 font-titulo text-3xl">{{ detalle.nombre }}</h3>
        <p class="my-2">{{ detalle.detalle }}</p>
        <p class="mb-2 text-sm"><strong>Para quién:</strong> {{ detalle.para }}</p>
        <p class="font-semibold">{{ precio(detalle.precio) }}</p>
        <button :disabled="detalle.agotado"
          class="mt-4 w-full rounded-full bg-frambuesa py-3 text-nube disabled:opacity-50"
          @click="cambiar(detalle.id, 1)">
          {{ detalle.agotado ? 'Agotado' : 'Agregar al carrito' }}{{ !detalle.agotado && carrito[detalle.id] ? ` (${carrito[detalle.id]})` : '' }}
        </button>
        <button class="mt-2 w-full rounded-full bg-ciruela py-3 text-nube" @click="detalle = null">Cerrar</button>
      </div>
    </div>
  </Transition>
</template>