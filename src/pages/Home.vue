<template>
  <v-container class="pa-6" fluid>
    <!-- topo: busca por nome em uma linha -->
    <v-row align="center" class="mb-4" justify="space-between">
      <v-col cols="12" md="8">
        <v-text-field
          v-model="search"
          append-icon="mdi-magnify"
          clearable
          dense
          label="Buscar por nome da receita"
        />
      </v-col>

      <v-col class="d-flex justify-end align-center" cols="12" md="4">
        <v-btn color="primary" @click="abrirModal">Cadastrar Receita</v-btn>
        <ImportRecipes class="ml-2" @imported="carregarReceitas" />
      </v-col>
    </v-row>

    <v-row align="center" class="mb-4">
      <v-col class="d-flex align-center" cols="12" md="8">
        <v-btn class="mr-2" outlined small @click="openTagSelector">
          <v-icon left>mdi-tag-multiple</v-icon>
          Selecionar tags
        </v-btn>

        <div>
          <v-chip
            v-for="t in visibleSelectedTags"
            :key="t"
            class="ma-1"
            outlined
            small
          >
            {{ t }}
            <v-icon class="ml-1" small @click.stop="removeTag(t)">mdi-close</v-icon>
          </v-chip>

          <v-chip
            v-if="extraTagsCount > 0"
            class="ma-1"
            outlined
            small
            @click="openTagSelector"
          >
            +{{ extraTagsCount }} outras
          </v-chip>
        </div>

        <v-btn
          v-if="selectedTags.length > 0"
          class="ml-3"
          small
          text
          @click="clearTags"
        >Limpar tags</v-btn>
      </v-col>

      <v-col cols="12" md="4">
        <v-select
          v-model="timeFilter"
          clearable
          dense
          item-title="label"
          item-value="value"
          :items="timeOptions"
          label="Filtrar por tempo"
        />
      </v-col>
    </v-row>

    <!-- Grid responsiva -->
    <v-row>
      <v-col
        v-for="r in paginatedRecipes"
        :key="r.id"
        class="d-flex"
        cols="12"
        lg="3"
        md="4"
        sm="6"
      >
        <RecipeCard
          :recipe="r"
          @delete="confirmarExclusao"
          @edit="editar"
        />
      </v-col>

      <v-col v-if="filtered.length === 0" cols="12">
        <v-alert type="info">Nenhuma receita encontrada com esses filtros.</v-alert>
      </v-col>
    </v-row>

    <!-- paginação -->
    <v-row class="mt-4" justify="center">
      <v-pagination v-if="totalPages > 1" v-model="page" :length="totalPages" />
    </v-row>

    <!-- modal form e dialog de exclusão -->
    <RecipeForm v-model="mostrarForm" :edit-recipe="receitaEditando" @save="salvar" />
    <v-dialog v-model="confirmDialog.show" width="400">
      <v-card>
        <v-card-title>Confirmar exclusão</v-card-title>
        <v-card-text>Tem certeza que deseja excluir essa receita?</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="confirmDialog.show = false">Cancelar</v-btn>
          <v-btn color="error" @click="excluir">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show">{{ snackbar.msg }}</v-snackbar>

    <!-- Tag selector dialog (componente) -->
    <TagSelector
      ref="tagSelectorRef"
      v-model="tagSelectorOpen"
      :allow-create="false"
      :selected="selectedTags"
      :tags="allTags"
      @confirm="onTagsConfirmed"
    />
  </v-container>
</template>

<script setup>
  import { computed, nextTick, onMounted, ref } from 'vue'
  import ImportRecipes from '@/components/ImportRecipes.vue'
  import RecipeCard from '@/components/RecipeCard.vue'
  import RecipeForm from '@/components/RecipeForm.vue'
  import TagSelector from '@/components/TagSelector.vue'
  import { addRecipe, deleteRecipe, getRecipes, updateRecipe } from '@/stores/recipes.js'

  // Estado
  const receitas = ref([])
  const search = ref('')
  const selectedTags = ref([])
  const timeFilter = ref(null)
  const page = ref(1)
  const perPage = 12
  // opções para o seletor de tempo (usado no v-select)
  const timeOptions = [
    { label: '0-15 min', value: '0-15' },
    { label: '15-30 min', value: '15-30' },
    { label: '30-60 min', value: '30-60' },
    { label: '60-90 min', value: '60-90' },
    { label: '90+ min', value: '90+' },
  ]

  const mostrarForm = ref(false)
  const receitaEditando = ref(null)
  const confirmDialog = ref({ show: false, id: null })
  const snackbar = ref({ show: false, msg: '', timeout: 2200 })

  const tagSelectorOpen = ref(false)
  const tagSelectorRef = ref(null)

  // Carrega receitas mantendo referência reativa
  function carregarReceitas () {
    const data = getRecipes()
    receitas.value.splice(0, receitas.value.length, ...data)
    // Ajusta página se necessário
    nextTick(() => {
      if (page.value > totalPages.value) page.value = totalPages.value
    })
  }

  onMounted(carregarReceitas)

  // Computeds
  const allTags = computed(() => {
    const set = new Set()
    for (const r of receitas.value) {
      for (const t of (r.tags || [])) set.add(t)
    }
    return Array.from(set).sort()
  })

  const visibleSelectedTags = computed(() => selectedTags.value.slice(0, 3))
  const extraTagsCount = computed(() => Math.max(0, selectedTags.value.length - 3))

  function totalMinutes (r) {
    if (!r.steps?.length) return 0
    return r.steps.reduce((s, st) => s + (Number(st.time) || 0), 0)
  }

  const filtered = computed(() => {
    return receitas.value.filter(r => {
      const text = (r.title + ' ' + (r.instructions || '')).toLowerCase()
      if (search.value && !text.includes(search.value.toLowerCase())) return false

      if (selectedTags.value.length > 0) {
        const has = selectedTags.value.every(t =>
          (r.tags || []).map(x => x.toLowerCase()).includes(t.toLowerCase()),
        )
        if (!has) return false
      }

      if (timeFilter.value) {
        const mins = totalMinutes(r)
        if (timeFilter.value === '0-15' && mins > 15) return false
        if (timeFilter.value === '15-30' && (mins < 15 || mins > 30)) return false
        if (timeFilter.value === '30-60' && (mins < 30 || mins > 60)) return false
        if (timeFilter.value === '60-90' && (mins < 60 || mins > 90)) return false
        if (timeFilter.value === '90+' && mins < 90) return false
      }

      return true
    })
  })

  const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
  const paginatedRecipes = computed(() => {
    const start = (page.value - 1) * perPage
    return filtered.value.slice(start, start + perPage)
  })

  // Ações CRUD
  function abrirModal () {
    receitaEditando.value = null
    mostrarForm.value = true
  }

  function editar (recipe) {
    receitaEditando.value = recipe
    mostrarForm.value = true
  }

  function confirmarExclusao (id) {
    // não substituir o objeto inteiro, apenas ajuste as propriedades para manter reatividade
    confirmDialog.value.show = true
    confirmDialog.value.id = id
  }

  async function excluir () {
    const id = confirmDialog.value.id
    if (!id) {
      confirmDialog.value.show = false
      return
    }

    try {
      // remove no store (fonte de verdade)
      deleteRecipe(id)

      // atualiza array reativo local removendo o item explicitamente
      const idx = receitas.value.findIndex(r => r.id === id)
      if (idx === -1) {
        // fallback: recarrega do store caso item não esteja no array local
        const data = getRecipes()
        receitas.value.splice(0, receitas.value.length, ...data)
      } else {
        receitas.value.splice(idx, 1)
      }

      // ajusta paginação/reactivity
      await nextTick()
      if (page.value > totalPages.value) page.value = totalPages.value

      snackbar.value = { show: true, msg: 'Receita excluída', timeout: 2200 }
    } catch (error) {
      snackbar.value = { show: true, msg: error.message || 'Erro ao excluir', timeout: 2200 }
    } finally {
      confirmDialog.value.show = false
      confirmDialog.value.id = null
    }
  }

  function salvar (recipe) {
    if (recipe.id && receitas.value.some(r => r.id === recipe.id)) {
      updateRecipe(recipe)
      snackbar.value = { show: true, msg: 'Receita atualizada', timeout: 2200 }
    } else {
      addRecipe({ ...recipe, id: recipe.id || Date.now() })
      snackbar.value = { show: true, msg: 'Receita criada', timeout: 2200 }
    }
    carregarReceitas()
  }

  // Tag selector
  function openTagSelector () {
    tagSelectorOpen.value = true
  }

  function onTagsConfirmed (tags) {
    selectedTags.value = tags || []
    tagSelectorOpen.value = false
  }

  function removeTag (t) {
    const idx = selectedTags.value.indexOf(t)
    if (idx !== -1) selectedTags.value.splice(idx, 1)
  }

  function clearTags () {
    selectedTags.value = []
  }

</script>

<style scoped>
/* pequenos ajustes visuais */
</style>
