import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App)
  .directive('reveal', {
    mounted(el) {
      el.classList.add('reveal')
      const o = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { el.classList.add('visible'); o.disconnect() }
      }, { threshold: 0.15 })
      o.observe(el)
    }
  })
  .mount('#app')
