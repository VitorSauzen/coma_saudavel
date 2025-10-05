<template>
  <v-container class="pa-6">
    <v-row>
      <v-col class="mx-auto" cols="12" md="8">
        <v-card>
          <v-card-title>
            <div>
              <div class="text-h5">Coma Saudável</div>
              <div class="text-caption">Catálogo de Receitas Saudáveis</div>
            </div>
            <v-spacer />
            <v-chip outlined>{{ version }}</v-chip>
          </v-card-title>

          <v-card-text>
            <p>
              Este projeto é um catálogo de receitas desenvolvido com <strong>Vue 3</strong> e <strong>Vuetify 3</strong>.
              O objetivo é demonstrar roteamento, componentização, diretivas Vue (v-for, v-if, v-bind, v-model, v-on),
              persistência via <code>localStorage</code> e um CRUD simples.
            </p>

            <v-divider class="my-4" />

            <v-row>
              <v-col cols="12" md="6">
                <v-list dense>
                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>Total de receitas</v-list-item-title>
                      <v-list-item-subtitle>{{ totalRecipes }}</v-list-item-subtitle>
                    </v-list-item-content>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>Demo importado</v-list-item-title>
                      <v-list-item-subtitle>{{ demoImported ? 'Sim' : 'Não' }}</v-list-item-subtitle>
                    </v-list-item-content>
                  </v-list-item>

                  <v-list-item>
                    <v-list-item-content>
                      <v-list-item-title>Última modificação</v-list-item-title>
                      <v-list-item-subtitle>{{ lastModifiedText }}</v-list-item-subtitle>
                    </v-list-item-content>
                  </v-list-item>
                </v-list>
              </v-col>

              <v-col cols="12" md="6">
                <div>
                  <h3 class="text-subtitle-1">Tecnologias</h3>
                  <v-chip class="ma-1" small>Vue 3</v-chip>
                  <v-chip class="ma-1" small>Vuetify 3</v-chip>
                  <v-chip class="ma-1" small>Vite</v-chip>
                  <v-chip class="ma-1" small>localStorage</v-chip>
                </div>

                <div class="mt-4">
                  <h3 class="text-subtitle-1">Contato / Repositório</h3>
                    <a href="https://github.com/VitorSauzen/coma_saudavel" target="_blank">
                    <v-icon start icon="mdi-github"></v-icon>
                    Coma Saudável (VitorSauzen)
                    </a>
                </div>
              </v-col>
            </v-row>

            <v-divider class="my-4" />

          </v-card-text>

          <v-card-actions>
            <v-btn text @click="$router.push('/')">Voltar</v-btn>
            <v-spacer />
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show">{{ snackbar.msg }}</v-snackbar>
  </v-container>
</template>

<script setup>
  import { computed, onMounted, ref } from 'vue'

  const version = 'v1.0.0'
  const snackbar = ref({ show: false, msg: '' })

  function getRecipes () {
    try {
      return JSON.parse(localStorage.getItem('recipes') || '[]')
    } catch {
      return []
    }
  }

  const recipes = ref([])
  const demoImported = ref(localStorage.getItem('demoImported') === 'true')

  function carregar () {
    recipes.value = getRecipes()
  }

  const totalRecipes = computed(() => recipes.value.length)
  const lastModifiedText = computed(() => {
    const key = 'recipes_last_modified'
    const t = localStorage.getItem(key)
    return t ? new Date(Number(t)).toLocaleString() : 'Nunca'
  })

  onMounted(() => {
    carregar()
  })
</script>

<style scoped>
/* estilos leves */
</style>
