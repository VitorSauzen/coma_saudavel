const KEY = 'recipes'

export function getRecipes () {
  return JSON.parse(localStorage.getItem(KEY)) || []
}

export function saveRecipes (recipes) {
  localStorage.setItem(KEY, JSON.stringify(recipes))
}

export function addRecipe (recipe) {
  const all = getRecipes()
  all.push(recipe)
  saveRecipes(all)
}

export function updateRecipe (updated) {
  const all = getRecipes().map(r => (r.id === updated.id ? updated : r))
  saveRecipes(all)
}

export function deleteRecipe (id) {
  const all = getRecipes()
  saveRecipes(all.filter(r => r.id !== id))
}
