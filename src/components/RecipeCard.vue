<template>
  <v-card
    class="recipe-card"
    :class="{ 'recipe-card--hover': hovering }"
    elevation="1"
    role="button"
    tabindex="0"
    @click="goToDetails"
    @keydown.enter.prevent="goToDetails"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
  >
    <!-- media area: altura responsiva via CSS clamp -->
    <v-sheet :aria-label="`Imagem da receita ${recipe.title || ''}`" class="card-media" role="img" :style="[bgStyle, mediaHeightStyle]" />

    <v-card-title class="card-title py-2">
      <div class="title-wrap">
        <div class="text-subtitle-1 title-text" :title="recipe.title">{{ recipe.title }}</div>
      </div>
    </v-card-title>

    <v-card-text class="card-body pa-3">
      <div class="tags mb-2">
        <v-chip
          v-for="(t, i) in recipe.tags || []"
          v-show="showTag(t)"
          :key="t + i"
          class="tag-chip"
          small
          :style="tagStyle(t)"
        >
          {{ t }}
        </v-chip>
      </div>

      <div class="text-body-2 instr" :title="recipe.instructions">
        {{ truncatedInstructions }}
      </div>

      <v-row class="meta-row mt-2" dense>
        <v-col class="pa-0" cols="6">
          <div class="text-caption">Ingredientes: <strong>{{ recipe.ingredients?.length || 0 }}</strong></div>
        </v-col>
        <v-col class="text-right pa-0" cols="6">
          <div class="text-caption">Tempo: <strong>{{ formattedTotalTime }}</strong></div>
        </v-col>
      </v-row>
    </v-card-text>

    <v-card-actions class="card-actions pa-2">
      <v-spacer />
      <v-btn :aria-label="`Editar ${recipe.title}`" icon small @click.stop="$emit('edit', recipe)">
        <v-icon size="18">mdi-pencil</v-icon>
      </v-btn>

      <v-btn
        :aria-label="`Excluir ${recipe.title}`"
        color="error"
        icon
        small
        @click.stop="confirmDelete"
      >
        <v-icon size="18">mdi-delete</v-icon>
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
  import { computed, ref } from 'vue'
  import { useRouter } from 'vue-router'

  const props = defineProps({
    recipe: { type: Object, required: true },
    tagFilter: { type: String, default: '' }, // optional: hides tags not matching
  })
  const emit = defineEmits(['edit', 'delete'])

  const router = useRouter()
  const hovering = ref(false)

  // navigation
  function goToDetails () {
    router.push({ path: `/receita/${props.recipe.id}` })
  }
  function confirmDelete () {
    emit('delete', props.recipe.id)
  }

  // (user-related permission logic removed)

  // truncated text
  const truncatedInstructions = computed(() => {
    const text = props.recipe.instructions || ''
    if (text.length > 140) return text.slice(0, 137) + '...'
    return text
  })

  // display total time: prefer recipe.totalTime (separado), fallback to readable sum of steps (se for desejado)
  function formatMins (m) {
    if (m == null || isNaN(Number(m))) return '—'
    const mins = Number(m)
    if (mins <= 0) return '0m'
    const h = Math.floor(mins / 60)
    const mm = mins % 60
    return h ? `${h}h ${mm}m` : `${mm}m`
  }

  const formattedTotalTime = computed(() => {
    // prefer explicit totalTime
    if (props.recipe.totalTime != null) return formatMins(props.recipe.totalTime)
    // fallback: sum of steps (if present)
    if (Array.isArray(props.recipe.steps) && props.recipe.steps.length > 0) {
      const mins = props.recipe.steps.reduce((s, st) => s + (Number(st.time) || 0), 0)
      return formatMins(mins)
    }
    return '—'
  })

  // optional tag filter
  function showTag (t) {
    if (!props.tagFilter) return true
    return t.toLowerCase().includes(props.tagFilter.toLowerCase())
  }

  const colorMap = {
    'sobremesas': { bg: '#FFEDEB', border: '#FFD1C4', text: '#7a2b00' },
    'sem glúten': { bg: '#E6FFF2', border: '#CFF0E6', text: '#0b4b3b' },
    'sem açúcares': { bg: '#FFF8E1', border: '#FFE9B3', text: '#5a3b00' },
    'vegan': { bg: '#E8FFF0', border: '#D7F7E8', text: '#0b4b3b' },
    'sobremesa': { bg: '#FFF0F6', border: '#FFD9EE', text: '#5a2b4b' },
  }

  // palette of pleasant pastel colors (fallback)
  const palette = [
    '#FFD7D7', // soft pink
    '#E6FFF2', // mint
    '#FFF5D9', // pale amber
    '#E8F4FF', // pale blue
    '#FFEDE6', // light peach
    '#F3E8FF', // pale purple
    '#DFF7E6', // greenish
    '#FFF0F0', // neutral light
  ]

  // helper: deterministic hash from string to number
  function hashString (s) {
    let h = 0
    for (let i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i)
      h = Math.trunc(h)
    }
    return Math.abs(h)
  }

  // compute text color (black/white) based on bg luminance (simple)
  function getContrastColor (hex) {
    // remove '#'
    const c = hex.replace('#', '')
    const r = Number.parseInt(c.slice(0, 2), 16)
    const g = Number.parseInt(c.slice(2, 4), 16)
    const b = Number.parseInt(c.slice(4, 6), 16)
    // relative luminance (approx)
    const yiq = (r * 299 + g * 587 + b * 114) / 1000
    return yiq >= 160 ? '#111827' : '#ffffff' // dark text for light bg else white
  }

  function tagStyle (tag) {
    if (!tag) return {}
    const key = String(tag).toLowerCase().trim()
    const mapped = colorMap[key]
    if (mapped) {
      return {
        'background': mapped.bg,
        'color': mapped.text,
        'border': `1px solid ${mapped.border}`,
        'font-weight': 600,
      }
    }
    // fallback: choose palette entry by hash
    const idx = hashString(key) % palette.length
    const bg = palette[idx]
    const color = getContrastColor(bg)
    return {
      'background': bg,
      color,
      'font-weight': 600,
    }
  }

  const bgStyle = computed(() => {
    const r = props.recipe || {}
    if (r.coverImage) {
      return {
        backgroundImage: `url(${r.coverImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    }
    // choose gradient based on first tag if mapped
    const firstTag = (r.tags && r.tags[0]) ? String(r.tags[0]).toLowerCase() : ''
    const map = {
      'sobremesas': 'linear-gradient(135deg,#fff0f6,#ffe6ed)',
      'sem glúten': 'linear-gradient(135deg,#e6fff2,#ddf7ff)',
      'sem açúcares': 'linear-gradient(135deg,#fffaf0,#fff2d9)',
      'vegan': 'linear-gradient(135deg,#f0fff0,#e6fff2)',
    }
    if (map[firstTag]) return { background: map[firstTag] }
    // otherwise pick a neutral subtle gradient based on hash for variety
    const idx = hashString(firstTag || (r.title || '')) % palette.length
    const color = palette[idx]
    return { background: `linear-gradient(135deg, ${color}, #ffffff)` }
  })

  // responsive media height style (clamp)
  const mediaHeightStyle = computed(() => {
    // clamp(min, preferred, max) -> prefer 18vw, min 120px, max 220px
    return { height: 'clamp(120px, 18vw, 220px)' }
  })
</script>

<style scoped>
.recipe-card {
  cursor: pointer;
  transition: transform .18s ease, box-shadow .18s ease;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  position: relative;
  background: var(--v-theme-surface);
  color: var(--v-theme-on-surface);
}

/* hover elevation */
.recipe-card--hover {
  transform: translateY(-6px) scale(1.01);
  box-shadow: 0 12px 30px rgba(0,0,0,0.12);
}

/* media area */
.card-media {
  border-bottom: 1px solid rgba(0,0,0,0.06);
  width: 100%;
  /* background handled inline */
}

/* title area */
.card-title {
  padding-left: 12px;
  padding-right: 12px;
}
.title-wrap { width: 100%; }
.title-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 600;
}

/* body */
.card-body {
  padding-top: 8px;
  padding-bottom: 8px;
  flex: 1 1 auto;
}

/* tags */
.tags { min-height: 28px; display:flex; flex-wrap:wrap; gap:6px; align-items:center; }

/* chip styling (filled) */
.tag-chip {
  border-radius: 10px;
  padding-left: 8px;
  padding-right: 8px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  font-weight: 600;
  box-shadow: none;
  border: none;
}

/* instruction text */
.instr { display:block; color: var(--v-theme-on-surface); }

/* meta row adjustments */
.meta-row .text-caption { color: var(--v-theme-on-surface); }

/* actions at bottom */
.card-actions {
  padding: 6px 8px;
  margin-top: auto;
  display:flex;
  align-items:center;
  justify-content:flex-end;
}

/* ensure icons keep correct proportions (we set size via prop) */
.v-icon { line-height:1; }

/* make cards equal height in a grid: ensure parent grid uses cols with same height (this is helped by height:100% above) */

/* reduce outer spacing (you can override grid gaps in Home.vue if needed) */
.recipe-card.ma-3 { margin: 8px !important; }
</style>
