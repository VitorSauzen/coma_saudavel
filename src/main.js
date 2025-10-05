// src/main.js
import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import App from './App.vue'
import router from './router'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: localStorage.getItem('theme') || 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          'primary': '#2E7D32',
          'on-primary': '#FFFFFF',
          'secondary': '#FFC107',
          'on-secondary': '#000000',
          'background': '#FAF9F6',
          'on-background': '#111827',
          'surface': '#FFFFFF',
          'on-surface': '#111827',
        },
      },
      dark: {
        dark: true,
        colors: {
          'primary': '#66BB6A',
          'on-primary': '#000000',
          'secondary': '#FFD54F',
          'on-secondary': '#000000',
          'background': '#121212',
          'on-background': '#E6E6E6',
          'surface': '#1E1E1E',
          'on-surface': '#E6E6E6',
        },
      },
    },
  },
})

createApp(App).use(router).use(vuetify).mount('#app')
