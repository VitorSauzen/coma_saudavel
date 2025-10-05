<template>
  <v-dialog v-model="localShow" max-width="900" persistent>
    <template #activator="{ props }" />

    <v-card>
      <v-card-title class="d-flex justify-space-between align-center">
        <div>
          <div class="text-h6">{{ isEdit ? 'Editar Receita' : 'Cadastrar Receita' }}</div>
          <div class="text-caption">{{ isEdit ? 'Altere os campos e salve.' : 'Preencha os dados e cadastre sua receita.' }}</div>
        </div>

        <div>
          <v-btn aria-label="Fechar" icon @click="close">
            <v-icon size="20">mdi-close</v-icon>
          </v-btn>
        </div>
      </v-card-title>

      <v-card-text class="form-body">
        <v-form ref="formRef" lazy-validation>

          <!-- TÍTULO -->
          <div class="form-section">
            <v-text-field
              v-model="form.title"
              clearable
              dense
              label="Título"
              required
              :rules="[rules.required]"
            />
          </div>

          <!-- TAGS -->
          <div class="form-section">
            <div class="text-subtitle-2">Tags selecionadas</div>

            <div class="tags-wrap">
              <div v-if="form.tags.length > 0">
                <v-chip
                  v-for="(t, i) in form.tags"
                  :key="t + i"
                  class="tag-chip"
                  small
                >
                  <span class="chip-label">{{ t }}</span>
                  <v-btn
                    :aria-label="`Remover tag ${t}`"
                    class="chip-close"
                    dense
                    icon
                    @click.stop="removeTag(t)"
                  >
                    <v-icon size="16">mdi-close</v-icon>
                  </v-btn>
                </v-chip>
              </div>

              <div v-else class="text-caption">Ainda não há tags selecionadas</div>
            </div>

            <div class="mt-2">
              <v-btn
                color="primary"
                dense
                small
                text
                @click="tagModalOpen = true"
              >
                <v-icon left size="18">mdi-tag-multiple</v-icon>
                Selecionar / Criar tags
              </v-btn>
            </div>

            <div v-if="tagsError" class="text-error mt-1">{{ tagsError }}</div>
          </div>

          <!-- INGREDIENTES -->
          <div class="form-section">
            <div class="d-flex align-center justify-space-between">
              <div class="text-subtitle-2">Ingredientes</div>
              <div v-if="invalidIngredients.length > 0" class="text-error small-note">Existem ingredientes vazios (corrija para salvar)</div>
            </div>

            <div>
              <v-row v-for="(ing, i) in form.ingredients" :key="i" align="center" class="row-compact">
                <v-col cols="8">
                  <v-text-field
                    v-model="form.ingredients[i]"
                    dense
                    :error="invalidIngredients.includes(i)"
                    :error-messages="invalidIngredients.includes(i) ? ['Campo obrigatório'] : []"
                    placeholder="Ex.: 2 xícaras de farinha"
                  />
                </v-col>

                <v-col class="d-flex" cols="2">
                  <v-btn
                    color="error"
                    dense
                    :disabled="form.ingredients.length === 1"
                    icon
                    @click="removeIngredient(i)"
                  >
                    <v-icon size="18">mdi-delete</v-icon>
                  </v-btn>
                </v-col>

                <v-col class="d-flex" cols="2">
                  <v-btn dense :disabled="i === 0" icon @click="moveIngredientUp(i)">
                    <v-icon size="18">mdi-arrow-up</v-icon>
                  </v-btn>
                  <v-btn dense :disabled="i === form.ingredients.length - 1" icon @click="moveIngredientDown(i)">
                    <v-icon size="18">mdi-arrow-down</v-icon>
                  </v-btn>
                </v-col>
              </v-row>
            </div>

            <v-row align="center" class="row-compact" dense>
              <v-col cols="9">
                <v-text-field
                  v-model="ingredientInput"
                  clearable
                  dense
                  label="Novo ingrediente"
                  placeholder="Ex.: 2 xícaras de farinha"
                  @keyup.enter="tryAddIngredient"
                />
              </v-col>
              <v-col class="d-flex" cols="3">
                <v-btn
                  block
                  color="primary"
                  dense
                  :disabled="!canAddIngredient"
                  @click="addIngredient"
                >
                  Adicionar
                </v-btn>
              </v-col>
            </v-row>

            <div v-if="ingredientError" class="text-error mt-1">{{ ingredientError }}</div>
          </div>

          <!-- TEMPO TOTAL DA RECEITA -->
          <div class="form-section">
            <div class="text-subtitle-2 mb-1">Tempo total da receita (em minutos)</div>
            <v-text-field
              v-model="form.totalTime"
              append-inner-icon="mdi-clock-outline"
              dense
              min="0"
              placeholder="Ex.: 60"
              step="5"
              type="number"
            />
            <div v-if="totalTimeError" class="text-error mt-1">{{ totalTimeError }}</div>
          </div>

          <!-- MODO DE PREPARO -->
          <div class="form-section">
            <v-textarea
              v-model="form.instructions"
              auto-grow
              dense
              label="Modo de preparo"
              required
              rows="6"
              :rules="[rules.required, rules.min10]"
            />
          </div>

          <!-- ETAPAS/TIMERS -->
          <div class="form-section">
            <div class="d-flex align-center justify-space-between">
              <div class="text-subtitle-2">Etapas / Timers</div>
              <v-btn dense small text @click="addStep">
                <v-icon left size="18">mdi-plus</v-icon>Adicionar etapa
              </v-btn>
            </div>

            <div>
              <v-row v-for="(step, i) in form.steps" :key="i" align="center" class="row-compact">
                <v-col cols="7">
                  <div class="text-subtitle-2 small-label mb-1">Descreva a etapa</div>
                  <v-text-field
                    v-model="step.text"
                    dense
                    :error="stepEmptyIndex.includes(i)"
                    :error-messages="stepEmptyIndex.includes(i) ? ['Campo obrigatório'] : []"
                    placeholder="Ex. Assar no forno"
                  />
                </v-col>

                <v-col cols="3">
                  <div class="text-subtitle-2 small-label mb-1">Tempo (em minutos)</div>
                  <v-text-field
                    v-model="step.time"
                    append-inner-icon="mdi-clock-outline"
                    dense
                    :error="stepTimeInvalidIndex.includes(i)"
                    :error-messages="stepTimeInvalidIndex.includes(i) ? ['Tempo inválido (0 ≤ step ≤ total)'] : []"
                    min="0"
                    placeholder="Ex.: 30"
                    step="5"
                    type="number"
                  />
                </v-col>

                <v-col class="d-flex align-center" cols="2">
                  <v-btn color="error" dense icon @click="removeStep(i)">
                    <v-icon size="18">mdi-delete</v-icon>
                  </v-btn>
                </v-col>
              </v-row>
            </div>

            <div v-if="stepError" class="text-error mt-1">{{ stepError }}</div>
          </div>
        </v-form>
      </v-card-text>

      <v-card-actions>
        <v-spacer />

        <!-- Botão Cancelar -->
        <v-btn dense text @click="close">Cancelar</v-btn>

        <!-- Botão Salvar / Cadastrar -->
        <v-btn
          color="primary"
          dense
          :disabled="!formValidToSave"
          :loading="loading"
          @click="onSubmit"
        >
          {{ isEdit ? 'Salvar' : 'Cadastrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <!-- TagSelector reutilizável -->
  <TagSelector
    v-model="tagModalOpen"
    :selected="form.tags"
    @confirm="tags => form.tags = tags"
  />
</template>

<script setup>
  import { computed, reactive, ref, watch } from 'vue'
  import TagSelector from '@/components/TagSelector.vue'

  const props = defineProps({
    modelValue: { type: Boolean, required: true },
    editRecipe: { type: Object, default: null },
  })
  const emit = defineEmits(['update:modelValue', 'save'])

  // dialog open state
  const localShow = ref(props.modelValue)
  watch(() => props.modelValue, v => (localShow.value = v))
  watch(localShow, v => emit('update:modelValue', v))

  // loading / form refs
  const loading = ref(false)
  const formRef = ref(null)

  // form reactive
  const form = reactive({
    id: null,
    title: '',
    ingredients: [],
    instructions: '',
    tags: [],
    steps: [],
    totalTime: null,
  })

  // ingredient helper
  const ingredientInput = ref('')
  const ingredientError = ref('')

  // tag modal
  const tagModalOpen = ref(false)
  const tagsError = ref('')

  // errors
  const stepError = ref('')
  const totalTimeError = ref('')

  // computed
  const canAddIngredient = computed(() => ingredientInput.value?.trim().length > 0)
  const isEdit = computed(() => !!props.editRecipe)

  // ingredient logic
  function tryAddIngredient () {
    if (canAddIngredient.value) addIngredient()
  }
  function addIngredient () {
    const txt = ingredientInput.value.trim()
    if (!txt) {
      ingredientError.value = 'Digite um ingrediente antes de adicionar.'; return
    }
    if (form.ingredients.map(i => i.toLowerCase()).includes(txt.toLowerCase())) {
      ingredientError.value = 'Ingrediente já adicionado.'
      ingredientInput.value = ''
      setTimeout(() => ingredientError.value = '', 1500)
      return
    }
    form.ingredients.push(txt)
    ingredientInput.value = ''
    ingredientError.value = ''
  }
  function removeIngredient (idx) {
    if (form.ingredients.length === 1) {
      // não permite remover último input — apenas limpa ele
      form.ingredients[0] = ''
      return
    }
    form.ingredients.splice(idx, 1)
  }

  function moveIngredientUp (i) {
    if (i > 0) {
      [form.ingredients[i - 1], form.ingredients[i]] = [form.ingredients[i], form.ingredients[i - 1]]
    }
  }
  function moveIngredientDown (i) {
    if (i < form.ingredients.length - 1) {
      [form.ingredients[i + 1], form.ingredients[i]] = [form.ingredients[i], form.ingredients[i + 1]]
    }
  }

  // steps
  function addStep () {
    form.steps.push({ text: '', time: null })
  }
  function removeStep (i) {
    form.steps.splice(i, 1)
  }

  // tag remove
  function removeTag (t) {
    const idx = form.tags.indexOf(t); if (idx !== -1) form.tags.splice(idx, 1)
  }

  // rules
  const rules = { required: v => !!v || 'Campo obrigatório', min10: v => (v && v.length >= 10) || 'Mínimo 10 caracteres' }

  // validation helpers
  const invalidIngredients = computed(() => {
    return form.ingredients
      .map((v, idx) => ({ v, idx }))
      .filter(x => !x.v || !String(x.v).trim())
      .map(x => x.idx)
  })

  const stepEmptyIndex = computed(() => {
    return form.steps
      .map((s, idx) => ({ s, idx }))
      .filter(x => !x.s.text || !String(x.s.text).trim())
      .map(x => x.idx)
  })

  const stepTimeInvalidIndex = computed(() => {
    return form.steps
      .map((s, idx) => ({ s, idx }))
      .filter(x => {
        // if time is null or empty = invalid
        if (x.s.time === null || x.s.time === '' || isNaN(Number(x.s.time))) return x.idx
        // negative invalid
        if (Number(x.s.time) < 0) return x.idx
        // greater than total invalid (only if totalTime set)
        if (form.totalTime && Number(x.s.time) > Number(form.totalTime)) return x.idx
        return false
      })
      .map(x => x.idx)
  })

  // overall form valid
  const formValidToSave = computed(() => {
    // reset error messages
    stepError.value = ''
    totalTimeError.value = ''
    tagsError.value = ''

    // basic field checks
    if (!form.title?.trim()) return false
    if (!form.instructions?.trim() || form.instructions.trim().length < 10) return false

    // ingredients: at least one non-empty
    const hasValidIngredient = form.ingredients.some(it => it && String(it).trim().length > 0)
    if (!hasValidIngredient) return false
    // and no invalid ingredient fields
    if (invalidIngredients.value.length > 0) return false

    // tags: at least one
    if (!form.tags || form.tags.length === 0) {
      tagsError.value = 'Informe ao menos 1 tag'; return false
    }

    // totalTime
    if (!form.totalTime || Number(form.totalTime) <= 0) {
      totalTimeError.value = 'Informe o tempo total da receita'; return false
    }

    // steps: if any step exists, each must have text and valid time; step times cannot exceed total
    for (const s of form.steps) {
      if (!s.text || !String(s.text).trim()) {
        stepError.value = 'Preencha todas as etapas (descrição)'; return false
      }
      if (s.time === null || s.time === '' || isNaN(Number(s.time))) {
        stepError.value = 'Preencha todas as etapas (tempo)'; return false
      }
      if (Number(s.time) < 0) {
        stepError.value = 'Tempo inválido'; return false
      }
      if (Number(s.time) > Number(form.totalTime)) {
        stepError.value = 'Tempo de uma etapa não pode ultrapassar o tempo total'; return false
      }
    }

    return true
  })

  // submit
  async function onSubmit () {
    if (loading.value) return
    if (!formValidToSave.value) return
    loading.value = true
    try {
      const toEmit = {
        id: form.id || Date.now(),
        title: form.title.trim(),
        ingredients: form.ingredients.map(i => i.trim()).filter(Boolean),
        instructions: form.instructions.trim(),
        tags: [...form.tags],
        steps: form.steps.map(s => ({ text: s.text.trim(), time: Number(s.time) })),
        totalTime: Number(form.totalTime),
      }
      emit('save', toEmit)
      localShow.value = false
    } finally {
      loading.value = false
    }
  }

  // close
  function close () {
    localShow.value = false
  }

  // watch editRecipe
  watch(() => props.editRecipe, r => {
    if (r) {
      form.id = r.id
      form.title = r.title || ''
      form.ingredients = Array.isArray(r.ingredients) && r.ingredients.length > 0 ? r.ingredients.map(x => x) : ['']
      form.instructions = r.instructions || ''
      form.tags = Array.isArray(r.tags) ? [...r.tags] : []
      form.steps = r.steps ? r.steps.map(s => ({ text: s.text || '', time: s.time ?? null })) : []
      form.totalTime = r.totalTime ?? null
    } else resetForm()
  }, { immediate: true })

  function resetForm () {
    form.id = null
    form.title = ''
    form.ingredients = ['']
    form.instructions = ''
    form.tags = []
    form.steps = []
    form.totalTime = null
    ingredientInput.value = ''
    ingredientError.value = ''
    stepError.value = ''
    totalTimeError.value = ''
    tagsError.value = ''
  }

  // watch localShow to reset when opening new form
  watch(localShow, v => {
    if (v && !props.editRecipe) resetForm()
  })
</script>

<style scoped>
/* utiliza variáveis do Vuetify para cores, garantindo adaptação light/dark */
.text-subtitle-2 {
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--v-theme-on-surface);
  margin: 0;
}

/* rótulos menores usados nas colunas */
.small-label {
  font-size: 0.78rem;
  color: var(--v-theme-on-surface);
}

/* erros respeitam a cor de erro do tema (fallback) */
.text-error {
  color: var(--v-theme-error, #f44336);
  font-size: 0.75rem;
}

/* seções do formulário com espaçamento reduzido */
.form-section {
  margin-bottom: 12px;
}

/* reduz espaçamento das linhas (mantendo col spacing) */
.row-compact {
  margin-bottom: 8px;
}

/* diminui padding do body do card */
.form-body {
  padding-top: 12px;
  padding-bottom: 12px;
}

/* chips mais compactos */
.tag-chip {
  margin: 4px 6px 4px 0;
  display: inline-flex;
  align-items: center;
}

/* label dentro da chip mantém contraste com tema */
.chip-label {
  color: var(--v-theme-on-surface);
  margin-right: 4px;
}

/* ajuste do botão close na chip para ser compacto */
.chip-close {
  min-width: 28px;
  height: 28px;
  padding: 2px;
}

/* pequenas notas */
.small-note {
  font-size: 0.78rem;
  color: var(--v-theme-error, #f44336);
}

/* reduz padding das ações do card */
.v-card-actions {
  padding: 8px 16px;
}

/* mantém ícones sem distorção: tamanho fixo por prop, evite sobreescrever aqui */
</style>
