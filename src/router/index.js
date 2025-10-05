import { createRouter, createWebHistory } from 'vue-router'
import About from '@/pages/About.vue'
import Home from '@/pages/Home.vue'
import RecipeDetails from '@/pages/RecipeDetails.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/receita/:id', component: RecipeDetails, props: true },
  { path: '/sobre', component: About },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
