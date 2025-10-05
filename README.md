# Coma Saudável — Catálogo de Receitas

Autor: Vitor Emanuel Silva Sauzen

Matrícula: 20230013295

Descrição
-------
"Coma Saudável" é um catálogo de receitas simples criado como projeto de atividade. O tema escolhido é "Coma Saudável" e o projeto demonstra um CRUD básico de receitas, filtragem por tags e tempo, paginação e persistência no localStorage. A interface usa Vue 3 + Vuetify 3 e o projeto é empacotado com Vite.

Instalação e execução
----------------------
Requisitos recomendados:
- Node.js 18+ (ou versão compatível com Vite)
- ou Bun 1.x (opcional — compatível com os scripts do projeto)

Instalar dependências (npm):

```powershell
npm install
```

Rodar em modo desenvolvimento:

```powershell
npm run dev
```

Com Bun (opcional):

```powershell
bun install
bun run dev
```

Build de produção:

```powershell
npm run build
npm run preview
```

Estrutura de rotas e componentes (breve)
---------------------------------------
- Rotas definidas em `src/router/index.js`:
  - `/` → `src/pages/Home.vue` — listagem e filtros, cadastro rápido de receita
  - `/receita/:id` → `src/pages/RecipeDetails.vue` — detalhes da receita
  - `/sobre` → `src/pages/About.vue` — página sobre o projeto

- Componentes principais em `src/components`:
  - `RecipeCard.vue` — cartão para cada receita na grid (botões de editar/excluir)
  - `RecipeForm.vue` — formulário modal para criar/editar receitas
  - `ImportRecipes.vue` — componente para importar receitas de demo/JSON
  - `TagSelector.vue` — seletor de tags (dialog)
  - `ThemeSwitcher.vue` — alterna tema claro/escuro (Vuetify)

Armazenamento
-------------
O projeto usa `localStorage` para persistir as receitas e um CRUD simples via o arquivo `src/stores/recipes.js`.
