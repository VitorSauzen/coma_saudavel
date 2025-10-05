<template>
  <div>
    <v-dialog v-model="open" max-width="600">
      <template #activator="{ props }">
        <slot name="activator" v-bind="props" />
      </template>

      <v-card>
        <v-card-title>
          <div class="d-flex align-center justify-space-between" style="width:100%">
            <div class="text-h6">Selecionar tags</div>
            <v-btn icon @click="close"><v-icon>mdi-close</v-icon></v-btn>
          </div>
        </v-card-title>

        <v-card-text>
          <v-text-field
            v-model="search"
            clearable
            dense
            placeholder="Procurar tags..."
            prepend-inner-icon="mdi-magnify"
          />

          <div class="mb-3">
            <v-chip
              v-for="t in filteredTags"
              :key="t"
              class="ma-1"
              filter
              :input-value="localSelected.includes(t)"
              outlined
              selectable
              @click="toggle(t)"
            >
              {{ t }}
            </v-chip>

            <div v-if="filteredTags.length === 0" class="text-caption mt-2">
              Nenhuma tag encontrada para "<strong>{{ search }}</strong>".
            </div>
          </div>

          <v-divider class="my-3" />

          <!-- seção de criação: visível apenas quando allowCreate === true -->
          <div v-if="allowCreate">
            <v-row align="center" dense>
              <v-col cols="8">
                <v-text-field v-model="newTagInput" dense label="Criar nova tag" @keyup.enter="addNewTag" />
              </v-col>
              <v-col class="d-flex" cols="4">
                <v-btn block color="primary" :disabled="!newTagInputTrim" @click="addNewTag">Adicionar tag</v-btn>
              </v-col>
            </v-row>

            <v-divider class="my-3" />
          </div>

          <div class="text-subtitle-2 mb-2">Selecionadas</div>
          <div v-if="localSelected.length > 0">
            <v-chip
              v-for="t in localSelected"
              :key="t"
              class="ma-1"
              close
              small
            >
              {{ t }}
              <v-icon class="ml-1" small @click.stop="remove(t)">mdi-close</v-icon>
            </v-chip>
          </div>
          <div v-else class="text-caption">Nenhuma selecionada</div>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn text @click="clear">Limpar</v-btn>
          <v-btn color="primary" @click="confirm">Confirmar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
  import { computed, onMounted, ref, watch } from 'vue'

  const props = defineProps({
    modelValue: { type: Boolean, default: false },
    selected: { type: Array, default: () => [] }, // seleção inicial
    // Nova prop: permite ativar/desativar criação de novas tags
    allowCreate: { type: Boolean, default: true },
  })
  const emits = defineEmits(['update:modelValue', 'confirm'])

  const open = ref(props.modelValue)
  watch(() => props.modelValue, v => (open.value = v))
  watch(open, v => emits('update:modelValue', v))

  const search = ref('')
  const localSelected = ref(Array.isArray(props.selected) ? [...props.selected] : [])
  watch(() => props.selected, v => (localSelected.value = Array.isArray(v) ? [...v] : []))

  const newTagInput = ref('')
  const newTagInputTrim = computed(() => newTagInput.value && newTagInput.value.trim().length > 0)

  // internal tags list (fetched from localStorage)
  const allTags = ref([])

  function loadTagsFromStorage () {
    const tagsSet = new Set()
    try {
      // 1) global_tags (explicit)
      const global = JSON.parse(localStorage.getItem('global_tags') || '[]')
      if (Array.isArray(global)) for (const t of global) tagsSet.add(t)

      // 2) extract tags from recipes
      const recipes = JSON.parse(localStorage.getItem('recipes') || '[]')
      if (Array.isArray(recipes)) {
        for (const r of recipes) {
          for (const t of (r.tags || [])) tagsSet.add(t)
        }
      }
    } catch (error) {
      console.error('Erro ao carregar tags do localStorage', error)
    }
    allTags.value = Array.from(tagsSet).sort((a, b) => a.localeCompare(b))
  }

  onMounted(loadTagsFromStorage)

  // filtra por busca (case-insensitive)
  const filteredTags = computed(() => {
    if (!search.value) return allTags.value
    const q = search.value.trim().toLowerCase()
    return allTags.value.filter(t => t.toLowerCase().includes(q))
  })

  function toggle (tag) {
    const idx = localSelected.value.indexOf(tag)
    if (idx === -1) localSelected.value.push(tag)
    else localSelected.value.splice(idx, 1)
  }

  function remove (tag) {
    const idx = localSelected.value.indexOf(tag)
    if (idx !== -1) localSelected.value.splice(idx, 1)
  }

  function clear () {
    localSelected.value = []
    search.value = ''
  }

  // add new tag and persist to global_tags in localStorage
  function addNewTag () {
    const txt = (newTagInput.value || '').trim()
    if (!txt) return
    // normalize
    const normalized = txt
    if (!allTags.value.map(x => x.toLowerCase()).includes(normalized.toLowerCase())) {
      allTags.value.push(normalized)
      allTags.value.sort((a, b) => a.localeCompare(b))
      // persist to global_tags
      try {
        const existing = JSON.parse(localStorage.getItem('global_tags') || '[]')
        const arr = Array.isArray(existing) ? existing : []
        if (!arr.map(x => x.toLowerCase()).includes(normalized.toLowerCase())) {
          arr.push(normalized)
          localStorage.setItem('global_tags', JSON.stringify(arr))
        }
      } catch (error) {
        console.error('Erro salvando global_tags', error)
        localStorage.setItem('global_tags', JSON.stringify([normalized]))
      }
    }
    // ensure selected
    if (!localSelected.value.map(x => x.toLowerCase()).includes(normalized.toLowerCase())) localSelected.value.push(normalized)
    newTagInput.value = ''
  }

  function confirm () {
    emits('confirm', [...localSelected.value])
    open.value = false
  }

  function close () {
    open.value = false
  }
</script>

<style scoped>
/* estilos leves */
</style>
