<template>
  <v-container class="pa-4 page-container">
    <v-row>
      <v-col class="mx-auto" cols="12" md="8">
        <v-card>
          <v-card-title class="title-row d-flex align-center">
            <div class="d-flex align-center">
              <v-btn
                :aria-label="'Voltar'"
                class="mr-2"
                icon
                small
                @click="goBack"
              >
                <v-icon size="18">mdi-arrow-left</v-icon>
              </v-btn>
              <div>
                <div class="text-h6 recipe-title">{{ recipe?.title || 'Receita não encontrada' }}</div>
                <!-- author display removed -->
              </div>
            </div>

            <v-spacer />
          </v-card-title>
          <v-card-text v-if="recipe" class="card-body">
            <div v-if="recipe.tags?.length" class="mb-2 tags-row">
              <v-chip
                v-for="(t, i) in recipe.tags"
                :key="t + i"
                class="ma-1"
                small
                :style="tagStyle(t)"
              >
                {{ t }}
              </v-chip>
            </div>

            <v-row class="content-row" dense>
              <!-- Ingredientes / checklist -->
              <v-col cols="12" md="6">
                <div class="section-title">Ingredientes</div>

                <v-list class="pa-0" dense nav>
                  <v-list-item
                    v-for="(ing, i) in recipe.ingredients || []"
                    :key="i"
                    class="ingredient-row pa-0"
                  >
                    <v-list-item-content class="pa-0">
                      <v-checkbox
                        v-model="checked[i]"
                        :aria-label="`Ingrediente ${ing}`"
                        dense
                        :label="ing"
                        @change="persistProgress"
                      />
                    </v-list-item-content>
                  </v-list-item>
                </v-list>

                <div class="row-actions">
                  <v-btn small text @click="limparChecklist">Limpar checklist</v-btn>
                </div>
              </v-col>

              <!-- Modo de preparo -->
              <v-col cols="12" md="6">
                <div class="section-title">Modo de preparo</div>
                <div class="instructions" v-html="formattedInstructions" />
              </v-col>
            </v-row>

            <v-divider class="my-3" />

            <!-- Etapas / timers -->
            <div>
              <div class="section-title">Etapas e timers</div>

              <v-row
                v-for="(step, i) in recipe.steps || []"
                :key="i"
                align="center"
                class="step-row"
                dense
              >
                <!-- descrição -->
                <v-col class="step-desc" cols="12" md="7">
                  <div class="step-index">{{ i + 1 }}.</div>
                  <div class="step-text">{{ step.text }}</div>
                  <div class="text-caption step-meta">Tempo: {{ step.time }} min</div>
                </v-col>

                <!-- controls -->
                <v-col class="d-flex align-center justify-end step-controls" cols="12" md="5">
                  <!-- remaining uses reactive `now` (one ticker) -->
                  <div v-if="timerState(i).status === 'running'" class="timer-display">
                    <div aria-live="polite" class="timer-remaining">{{ remainingText(i) }}</div>
                  </div>

                  <div v-else-if="timerState(i).status === 'paused'" class="timer-display">
                    <div class="timer-paused">Pausado • {{ remainingText(i) }}</div>
                  </div>

                  <div class="timer-actions">
                    <template v-if="timerState(i).status === 'idle'">
                      <v-btn color="primary" :disabled="!step.time || step.time <= 0" small @click="startTimer(i, step.time)">
                        Iniciar ({{ step.time }}m)
                      </v-btn>
                    </template>

                    <template v-else-if="timerState(i).status === 'running'">
                      <v-btn :aria-label="'Pausar timer ' + (i+1)" icon small @click="pauseTimer(i)">
                        <v-icon size="18">mdi-pause</v-icon>
                      </v-btn>

                      <v-btn :aria-label="'Parar timer ' + (i+1)" icon small @click="stopTimer(i)">
                        <v-icon size="18">mdi-stop</v-icon>
                      </v-btn>
                    </template>

                    <template v-else-if="timerState(i).status === 'paused'">
                      <v-btn :aria-label="'Retomar timer ' + (i+1)" icon small @click="resumeTimer(i)">
                        <v-icon size="18">mdi-play</v-icon>
                      </v-btn>

                      <v-btn :aria-label="'Cancelar timer ' + (i+1)" icon small @click="stopTimer(i)">
                        <v-icon size="18">mdi-stop</v-icon>
                      </v-btn>
                    </template>
                  </div>
                </v-col>
              </v-row>
            </div>
          </v-card-text>

          <v-card-text v-else>
            <p>Receita não encontrada — verifique se o ID existe.</p>
          </v-card-text>

          <v-card-actions class="card-actions">
            <v-spacer />

            <!-- Botão Excluir -->
            <v-btn
              v-if="recipe"
              color="error"
              small
              text
              @click="confirmDeleteOpen = true"
            >
              <v-icon class="mr-1" size="18">mdi-delete</v-icon>
              Excluir
            </v-btn>

            <!-- Botão Editar -->
            <v-btn
              v-if="recipe"
              color="primary"
              small
              text
              @click="openEditModal(recipe)"
            >
              <v-icon class="mr-1" size="18">mdi-pencil</v-icon>
              Editar
            </v-btn>

            <!-- Botão Voltar -->
            <v-btn small text @click="goBack">Voltar</v-btn>
          </v-card-actions>
          <RecipeForm v-model="mostrarForm" :edit-recipe="receitaEditando" @save="salvar" />
        </v-card>
      </v-col>
    </v-row>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar.show" :timeout="snackbar.timeout">{{ snackbar.msg }}</v-snackbar>

    <!-- Confirm dialog for delete (recipe) -->
    <v-dialog v-model="confirmDeleteOpen" max-width="420">
      <v-card>
        <v-card-title class="text-h6">Confirmar exclusão</v-card-title>
        <v-card-text>
          Tem certeza que deseja excluir a receita "<strong>{{ recipe?.title }}</strong>"? Esta ação é permanente.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="confirmDeleteOpen = false">Cancelar</v-btn>
          <v-btn color="error" @click="deleteRecipe">Excluir</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
  import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import timerSound from '@/assets/Timer-End2.m4a'
  import RecipeForm from '@/components/RecipeForm.vue'

  const route = useRoute()
  const router = useRouter()
  const id = route.params.id

  const recipe = ref(null)
  const checked = ref([])

  // timersState: { [index]: { status: 'idle'|'running'|'paused', end?: number, remaining?: number } }
  const timersState = reactive({})
  const snackbar = ref({ show: false, msg: '', timeout: 4000 })

  // single ticker to update "now" once per second (Vue reactive)
  const now = ref(Date.now())
  let ticker = null

  // SOUND: single audio object using imported asset
  let audio = null
  let lastPlayedAt = 0 // timestamp to debounce playback
  const PLAY_DEBOUNCE_MS = 2000 // if we played within last 2s, skip new play

  try {
    audio = new Audio(timerSound)
    audio.preload = 'auto'
  } catch (error) {
    audio = null
    console.warn('Audio não carregado:', error)
  }

  /* localStorage keys */
  const progressKey = () => `progress_${id}`
  const timersKey = () => `timers_${id}`

  const mostrarForm = ref(false)
  const receitaEditando = ref(null)

  // abre modal de edição preenchido com a receita atual
  function openEditModal (recipe) {
    receitaEditando.value = { ...recipe } // clone para não alterar direto
    mostrarForm.value = true
  }

  function salvar (updatedRecipe) {
    const allRecipes = JSON.parse(localStorage.getItem('recipes') || '[]')
    const idx = allRecipes.findIndex(r => r.id === updatedRecipe.id)
    if (idx !== -1) {
      allRecipes[idx] = updatedRecipe
      localStorage.setItem('recipes', JSON.stringify(allRecipes))
      recipe.value = updatedRecipe // atualiza tela
    }
    mostrarForm.value = false
  }

  function loadRecipeById (id) {
    try {
      const all = JSON.parse(localStorage.getItem('recipes') || '[]')
      return all.find(r => String(r.id) === String(id)) || null
    } catch (error) {
      console.error('Erro ao ler recipes do localStorage', error)
      return null
    }
  }

  function loadProgress () {
    try {
      const p = JSON.parse(localStorage.getItem(progressKey()) || 'null')
      checked.value = p && Array.isArray(p.checked) ? p.checked : (recipe.value?.ingredients || []).map(() => false)
    } catch {
      checked.value = (recipe.value?.ingredients || []).map(() => false)
    }
  }

  function persistProgress () {
    localStorage.setItem(progressKey(), JSON.stringify({ checked: checked.value, updatedAt: Date.now() }))
  }

  /* timers persistence */
  function loadTimersFromStorage () {
    try {
      const raw = JSON.parse(localStorage.getItem(timersKey()) || '{}')
      for (const [k, v] of Object.entries(raw || {})) {
        timersState[k] = v
      }
      // normalize: if running but expired -> finish immediately
      for (const [k, s] of Object.entries(timersState)) {
        const idx = Number(k)
        if (s.status === 'running' && (!s.end || Date.now() >= s.end)) {
          // finish now
          onTimerFinish(idx)
          delete timersState[idx]
        }
      }
    } catch (error) {
      console.error('Erro ao carregar timers', error)
    }
  }
  function saveTimersToStorage () {
    localStorage.setItem(timersKey(), JSON.stringify(timersState))
  }

  /* TIMER HELPERS using single ticker + computed remaining */
  function timerState (index) {
    return timersState[index] || { status: 'idle' }
  }

  function startTimer (index, minutes) {
    if (timersState[index] && timersState[index].status === 'running') return
    const ms = Math.max(0, Number(minutes) * 60 * 1000)
    const end = Date.now() + ms
    timersState[index] = { status: 'running', end }
    saveTimersToStorage()
    snackbar.value = { show: true, msg: `Timer iniciado (etapa ${index + 1}) — ${minutes} min`, timeout: 2200 }
  }

  function pauseTimer (index) {
    const s = timersState[index]
    if (!s || s.status !== 'running') return
    const remaining = Math.max(0, s.end - Date.now())
    s.status = 'paused'
    s.remaining = remaining
    delete s.end
    saveTimersToStorage()
    snackbar.value = { show: true, msg: `Timer pausado (etapa ${index + 1})`, timeout: 1600 }
  }

  function resumeTimer (index) {
    const s = timersState[index]
    if (!s || s.status !== 'paused') return
    const end = Date.now() + (Number(s.remaining) || 0)
    s.status = 'running'
    s.end = end
    delete s.remaining
    saveTimersToStorage()
    snackbar.value = { show: true, msg: `Timer retomado (etapa ${index + 1})`, timeout: 1600 }
  }

  function stopTimer (index) {
    if (timersState[index]) {
      delete timersState[index]
      saveTimersToStorage()
    }
    snackbar.value = { show: true, msg: `Timer cancelado (etapa ${index + 1})`, timeout: 1600 }
  }

  /* called when timer expires */
  function onTimerFinish (index) {
    // play sound once, debounce multiple finishes
    const nowTs = Date.now()
    if (audio && (nowTs - lastPlayedAt > PLAY_DEBOUNCE_MS)) {
      lastPlayedAt = nowTs
      try {
        audio.currentTime = 0
        audio.play().catch(() => {
        // browsers may block autoplay; that's fine
        })
      } catch (error) {
        console.warn('Erro ao tocar som:', error)
      }
    }
    snackbar.value = { show: true, msg: `⏰ Etapa ${index + 1} concluída!`, timeout: 5000 }
  }

  /* remaining text computed from timersState and now */
  function remainingText (index) {
    const s = timersState[index]
    if (!s) return '--:--'
    let ms = 0
    if (s.status === 'running') ms = Math.max(0, s.end - now.value)
    else if (s.status === 'paused') ms = Number(s.remaining) || 0
    if (ms <= 0) return '00:00'
    const totalSeconds = Math.ceil(ms / 1000)
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  /* lifecycle: ticker */
  function startTicker () {
    if (ticker) return
    ticker = setInterval(() => {
      now.value = Date.now()
      // check running timers for expiration on each tick
      for (const [k, s] of Object.entries(timersState)) {
        const idx = Number(k)
        if (s.status === 'running' && s.end && now.value >= s.end) {
          // finish
          onTimerFinish(idx)
          delete timersState[idx]
          saveTimersToStorage()
        }
      }
    }, 1000)
  }
  function stopTicker () {
    if (ticker) {
      clearInterval(ticker)
      ticker = null
    }
  }

  /* checklist */
  function limparChecklist () {
    checked.value = (recipe.value?.ingredients || []).map(() => false)
    persistProgress()
    snackbar.value = { show: true, msg: 'Checklist limpo.', timeout: 1600 }
  }

  function goBack () {
    router.back()
  }

  /* delete recipe logic (confirmation handled in template) */
  const confirmDeleteOpen = ref(false)
  function deleteRecipe () {
    if (!recipe.value) return
    try {
      const all = JSON.parse(localStorage.getItem('recipes') || '[]')
      const idx = all.findIndex(r => String(r.id) === String(recipe.value.id))
      if (idx === -1) {
        snackbar.value = { show: true, msg: 'Receita não encontrada para exclusão.', timeout: 2200 }
        confirmDeleteOpen.value = false
      } else {
        all.splice(idx, 1)
        localStorage.setItem('recipes', JSON.stringify(all))
        // cleanup timers/progress
        localStorage.removeItem(`timers_${recipe.value.id}`)
        localStorage.removeItem(`progress_${recipe.value.id}`)
        // stop ticker and timers
        stopTicker()
        // feedback
        snackbar.value = { show: true, msg: 'Receita excluída com sucesso.', timeout: 2200 }
        // close dialog and navigate back after small delay for UX
        confirmDeleteOpen.value = false
        setTimeout(() => {
          router.push('/') // or router.back()
        }, 450)
      }
    } catch (error) {
      console.error('Erro ao excluir receita', error)
      snackbar.value = { show: true, msg: 'Erro ao excluir receita.', timeout: 2200 }
      confirmDeleteOpen.value = false
    }
  }

  /* tag style (deterministic palette) */
  const palette = [
    '#FFD7D7', '#E6FFF2', '#FFF5D9', '#E8F4FF', '#FFEDE6', '#F3E8FF', '#DFF7E6', '#FFF0F0',
  ]
  function hashString (s) {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i)
      h = Math.trunc(h)
    }
    return Math.abs(h)
  }
  function getContrastColor (hex) {
    const c = hex.replace('#', '')
    const r = Number.parseInt(c.slice(0, 2), 16)
    const g = Number.parseInt(c.slice(2, 4), 16)
    const b = Number.parseInt(c.slice(4, 6), 16)
    const yiq = (r * 299 + g * 587 + b * 114) / 1000
    return yiq >= 160 ? '#111827' : '#ffffff'
  }
  function tagStyle (tag) {
    const key = (tag || '').toLowerCase().trim()
    if (!key) return {}
    const idx = hashString(key) % palette.length
    const bg = palette[idx]
    const color = getContrastColor(bg)
    return { 'background': bg, color, 'font-weight': 600 }
  }

  /* formatted instructions */
  const formattedInstructions = computed(() => {
    const text = recipe.value?.instructions || ''
    return text.split('\n').map(s => `<p>${s}</p>`).join('')
  })

  /* lifecycle */
  onMounted(() => {
    recipe.value = loadRecipeById(id)
    if (!recipe.value) return
    if (!Array.isArray(recipe.value.ingredients)) recipe.value.ingredients = []
    if (!Array.isArray(recipe.value.steps)) recipe.value.steps = []

    loadProgress()
    loadTimersFromStorage()
    startTicker()
  })

  onBeforeUnmount(() => {
    stopTicker()
    // ensure saved
    saveTimersToStorage()
  })
</script>

<style scoped>
/* compact, theme-aware styling */
.page-container { max-width: 980px; margin: 0 auto; }

/* title row */
.title-row { padding: 12px 16px; gap: 8px; align-items: center; }
.recipe-title { margin: 0; color: var(--v-theme-on-surface); font-weight: 700; font-size: 1.125rem; }
.author-text { color: var(--v-theme-on-surface); opacity: 0.8; font-size: 0.8rem; }

/* body */
.card-body { padding: 12px 16px; }

/* tag chips */
.tags-row { margin-bottom: 8px; }
.tags-row .v-chip { border-radius: 8px; padding-left: 8px; padding-right: 8px; height: 28px; }

/* sections */
.section-title { font-weight: 600; font-size: 0.95rem; margin-bottom: 8px; color: var(--v-theme-on-surface); }
.instructions { color: var(--v-theme-on-surface); line-height: 1.45; font-size: 0.95rem; }

/* ingredient rows */
.ingredient-row { padding: 4px 0; }
.ingredient-row .v-list-item__content { padding: 0; }

/* compact actions */
.row-actions { margin-top: 8px; }

/* steps */
.step-row { margin-bottom: 8px; align-items: center; }
.step-desc { display:flex; flex-direction:column; gap:4px; }
.step-index { font-weight:600; color: var(--v-theme-on-surface); }
.step-text { font-size: 0.95rem; color: var(--v-theme-on-surface); }
.step-meta { color: var(--v-theme-on-surface); opacity: 0.75; font-size: 0.78rem; }

/* timer controls */
.timer-display { margin-right: 8px; font-weight:700; color: var(--v-theme-primary); min-width:72px; text-align:right; }
.timer-paused { color: var(--v-theme-on-surface); opacity:0.9; min-width:72px; text-align:right; }
.timer-remaining { font-family: 'Roboto Mono', monospace; }

.timer-actions { display:inline-flex; gap:6px; align-items:center; }

/* card actions */
.card-actions { padding: 8px 12px; }

/* responsive tweaks */
@media (max-width: 840px) {
  .timer-display { min-width: 60px; font-size: 0.95rem; }
  .recipe-title { font-size: 1rem; }
  .card-body { padding: 10px; }
}

/* accessibility: visible focus */
:focus { outline: 3px solid color-mix(in srgb, var(--v-theme-primary) 18%, var(--v-theme-on-surface)); outline-offset: 2px; }
</style>
