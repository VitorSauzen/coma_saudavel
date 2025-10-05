<template>
  <v-app>
    <v-app-bar color="primary" dark dense>
      <v-app-bar-nav-icon class="d-md-none" @click="drawer = !drawer" />

      <v-toolbar-title>
        <RouterLink class="brand-link" to="/">
          <v-icon class="mr-2" size="20">mdi-food-apple</v-icon>
          Coma Saudável
        </RouterLink>
      </v-toolbar-title>

      <!-- Nav links (desktop) -->
      <div class="d-none d-md-flex nav-links">
        <RouterLink class="nav-btn" to="/">
          Início
        </RouterLink>

        <RouterLink class="nav-btn" to="/sobre">
          Sobre
        </RouterLink>
      </div>

      <v-spacer />

      <!-- Theme Switcher (icons) -->
      <ThemeSwitcher />
    </v-app-bar>

    <!-- Drawer (mobile) -->
    <v-navigation-drawer v-model="drawer" app temporary>
      <v-list dense>

        <v-list-item @click="navigateTo('/')">
          <v-row align="center" class="fill-height" no-gutters>
            <v-col cols="2"><v-icon>mdi-home</v-icon></v-col>
            <v-col cols="10"><span>Início</span></v-col>
          </v-row>
        </v-list-item>

        <v-list-item @click="navigateTo('/sobre')">
          <v-row align="center" class="fill-height" no-gutters>
            <v-col cols="2"><v-icon>mdi-information</v-icon></v-col>
            <v-col cols="10"><span>Sobre</span></v-col>
          </v-row>
        </v-list-item>

      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container class="pa-4" fluid>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import ThemeSwitcher from '@/components/ThemeSwitcher.vue'

  const drawer = ref(false)
  const router = useRouter()
  function navigateTo (path) {
    drawer.value = false
    router.push(path)
  }
</script>

<style scoped>
.brand-link {
  text-decoration: none;
  color: inherit;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

/* NAV BUTTONS
   - espaçamento maior
   - hover: leve elevação/translação
   - click: efeito de escala
*/
.nav-links {
  display: flex;
  align-items: center;
  gap: 14px;
}

.nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 16px;
  border-radius: 10px;
  color: rgba(255,255,255,0.95);
  text-decoration: none;
  font-weight: 600;
  transition: transform .14s ease, box-shadow .14s ease, background-color .14s ease;
  user-select: none;
  cursor: pointer;
}

/* hover */
.nav-btn:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 26px rgba(0,0,0,0.12);
}

/* active (mouse down) */
.nav-btn:active {
  transform: translateY(-1px) scale(0.99);
}

/* quando rota ativa (vue-router adiciona router-link-active) */
.nav-btn.router-link-active {
  background: var(--v-theme-primary);
  color: var(--v-theme-on-primary, #fff);
  box-shadow: 0 12px 26px rgba(0,0,0,0.12);
}

/* reduz espaços gerais no app */
.v-application .v-container {
  gap: 12px;
}

/* responsividade e tamanhos menores no mobile (ajuste automático) */
@media (max-width: 960px) {
  .nav-links { display: none; }
}
</style>
