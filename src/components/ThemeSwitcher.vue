<template>
  <div aria-label="Alternar tema" class="theme-switcher" role="group">
    <v-tooltip location="bottom">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          aria-label="Alternar tema"
          class="theme-btn"
          size="medium"
          style="margin-right: 16px;"
          variant="tonal"
          @click="toggleTheme"
          @keydown.enter.prevent="toggleTheme"
        >
          <v-icon size="24">{{ isDark ? 'mdi-weather-sunny' : 'mdi-weather-night' }}</v-icon>
        </v-btn>
      </template>
      <span>Clique para tema {{ isDark ? 'claro' : 'escuro' }}</span>
    </v-tooltip>
  </div>
</template>

<script setup>
  import { computed } from 'vue'
  import { useTheme } from 'vuetify'

  const theme = useTheme()

  const isDark = computed(() => theme.global.name.value === 'dark')

  function toggleTheme () {
    const newTheme = isDark.value ? 'light' : 'dark'
    theme.global.name.value = newTheme
    localStorage.setItem('theme', newTheme)
  }
</script>

<style scoped>
.theme-switcher {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* botões maiores e mais óbvios — clique no ícone */
.theme-btn {
  width: 44px;
  height: 44px;
  min-width: 44px;
  border-radius: 10px;
  transition: transform .12s ease, box-shadow .12s ease, opacity .12s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  /* visual neutro por padrão */
  opacity: 0.9;
}

/* hover: sobe levemente */
.theme-btn:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 10px 24px rgba(0,0,0,0.12);
  opacity: 1;
}

/* foco keyboard */
.theme-btn:focus {
  outline: 2px solid rgba(0,0,0,0.12);
  outline-offset: 2px;
}

/* estilo do ícone ativo (tema atual) */
.theme-btn.active {
  /* usa cor tonal do Vuetify, fica destacado */
  box-shadow: 0 8px 18px rgba(0,0,0,0.12);
  transform: translateY(-2px);
}

/* hint textual discreto */
.hint {
  font-size: 0.73rem;
  color: rgba(255,255,255,0.85);
  margin-left: 8px;
  user-select: none;
}

/* reduz a hint em temas claros para contraste */
:root .hint {
  color: rgba(0,0,0,0.6);
}

/* quando em dark, deixa hint claro */
.theme-switcher :deep(.v-theme--dark) .hint {
  color: rgba(255,255,255,0.85);
}
</style>
