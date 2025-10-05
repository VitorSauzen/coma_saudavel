<template>
  <div>
    <v-btn
      v-if="!demoImported"
      color="secondary"
      :disabled="loading"
      :loading="loading"
      @click="onImport"
    >
      <v-icon left>mdi-database-import</v-icon>
      Importar Receitas
    </v-btn>

    <v-snackbar v-model="snackbar.show" :timeout="3000">
      {{ snackbar.msg }}
    </v-snackbar>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import demoData from '@/assets/receitas-demo.json'

  const loading = ref(false)
  const snackbar = ref({ show: false, msg: '' })
  const demoImported = ref(localStorage.getItem('demoImported') === 'true')

  function getStored () {
    try {
      return JSON.parse(localStorage.getItem('recipes') || '[]')
    } catch (error) {
      console.error('Erro parse localStorage recipes', error)
      return []
    }
  }

  function setStored (arr) {
    localStorage.setItem('recipes', JSON.stringify(arr))
  }

  // evita duplicação por título (poderia melhorar por id)
  function mergeUnique (existing, incoming) {
    const existTitles = new Set(existing.map(r => (r.title || '').trim().toLowerCase()))
    const toAdd = incoming.filter(d => !existTitles.has((d.title || '').trim().toLowerCase()))
    // garanta ids, author = 'demo' e totalTime
    const normalized = toAdd.map(d => ({
      id: d.id || Date.now() + Math.floor(Math.random() * 10_000),
      title: d.title || 'Sem título',
      ingredients: Array.isArray(d.ingredients) ? d.ingredients : (d.ingredients ? String(d.ingredients).split('\n') : []),
      instructions: d.instructions || '',
      tags: d.tags || [],
      steps: d.steps || [],
      totalTime: d.totalTime || (Array.isArray(d.steps) ? d.steps.reduce((sum, s) => sum + (Number(s.time) || 0), 0) : 0),
      // author removed on import
    }))
    return existing.concat(normalized)
  }

  async function onImport () {
    if (demoImported.value || loading.value) return
    loading.value = true
    try {
      // simula fetch/tempo
      await new Promise(resolve => setTimeout(resolve, 400))

      const existing = getStored()
      const merged = mergeUnique(existing, demoData)
      setStored(merged)
      localStorage.setItem('demoImported', 'true')
      demoImported.value = true
      snackbar.value = { show: true, msg: `${merged.length - existing.length} receitas importadas.` }
      emitImported()
    } catch (error) {
      console.error('Erro importando demo', error)
      snackbar.value = { show: true, msg: 'Erro ao importar receitas.' }
    } finally {
      loading.value = false
    }
  }

  // emitir evento para o pai (script setup)
  const emit = defineEmits(['imported'])
  function emitImported () {
    emit('imported')
  }
</script>

<style scoped>
/* estilos leves */
</style>
