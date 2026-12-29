import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useFlashStore } from '@/stores/flash'

declare module 'vue-router' {
  interface RouteMeta {
    /** Item do menu que fica marcado. */
    section?: 'dashboard' | 'playthroughs' | 'games' | 'years'
    /** Mostra o botão flutuante de registrar zerada no celular. */
    floatingAction?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
  {
    path: '/painel',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { section: 'dashboard', floatingAction: true },
  },
  {
    path: '/zeradas',
    name: 'playthroughs',
    component: () => import('@/views/PlaythroughsView.vue'),
    meta: { section: 'playthroughs', floatingAction: true },
  },
  {
    path: '/zeradas/nova',
    name: 'playthrough-create',
    component: () => import('@/views/PlaythroughCreateView.vue'),
    meta: { section: 'playthroughs' },
  },
  {
    path: '/zeradas/:id/editar',
    name: 'playthrough-edit',
    component: () => import('@/views/PlaythroughEditView.vue'),
    props: true,
    meta: { section: 'playthroughs' },
  },
  {
    path: '/jogos',
    name: 'games',
    component: () => import('@/views/GamesView.vue'),
    meta: { section: 'games', floatingAction: true },
  },
  {
    path: '/jogos/novo',
    name: 'game-create',
    component: () => import('@/views/GameFormView.vue'),
    meta: { section: 'games' },
  },
  {
    path: '/jogos/:id',
    name: 'game',
    component: () => import('@/views/GameView.vue'),
    props: true,
    meta: { section: 'games' },
  },
  {
    path: '/jogos/:id/editar',
    name: 'game-edit',
    component: () => import('@/views/GameFormView.vue'),
    props: true,
    meta: { section: 'games' },
  },
  {
    path: '/anos',
    name: 'years',
    component: () => import('@/views/YearsView.vue'),
    meta: { section: 'years', floatingAction: true },
  },
  {
    path: '/anos/:year(\\d{4})',
    name: 'year',
    component: () => import('@/views/YearView.vue'),
    props: (route) => ({ year: Number(route.params.year) }),
    meta: { section: 'years', floatingAction: true },
  },
  { path: '/perfil', name: 'profile', component: () => import('@/views/ProfileView.vue') },
  {
    path: '/:path(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // Trocar filtros ou a busca não mexe na rolagem; mudar de página, sim.
  scrollBehavior: (to, from, saved) =>
    saved ?? (to.path === from.path && to.query.page === from.query.page ? false : { top: 0 }),
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.settled()

  if (auth.status === 'ready') return to.name === 'home' ? { name: 'dashboard' } : true

  // A tela inicial trata quem não entrou, quem não foi liberado e a falha ao verificar.
  return to.name === 'home' ? true : { name: 'home', query: { voltar: to.fullPath } }
})

router.afterEach((to, from, failure) => {
  if (!failure && to.path !== from.path) useFlashStore().advance()
})

export default router
