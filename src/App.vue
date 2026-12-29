<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLayout from '@/components/layout/AppLayout.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const library = useLibraryStore()

const isHome = computed(() => route.name === 'home')

// Entrar ou sair muda de tela sem esperar uma navegação.
watch(
  () => auth.status,
  (status) => {
    if (!route.name) return

    if (status === 'ready' && isHome.value) {
      const back = route.query.voltar

      router.replace(
        typeof back === 'string' && back.startsWith('/') ? back : { name: 'dashboard' },
      )
    } else if (status === 'signed-out' && !isHome.value) {
      router.replace({ name: 'home' })
    }
  },
)
</script>

<template>
  <RouterView v-if="isHome" />

  <AppLayout v-else-if="auth.status === 'ready' && library.ready">
    <RouterView v-slot="{ Component }">
      <component :is="Component" :key="route.path" />
    </RouterView>
  </AppLayout>

  <div v-else class="flex min-h-screen items-center justify-center">
    <EmptyState
      v-if="library.failed"
      title="Não foi possível carregar os seus dados"
      description="Confira a conexão e tente de novo."
    >
      <AppButton @click="library.retry">Tentar de novo</AppButton>
    </EmptyState>
    <span v-else class="text-muted" role="status">
      <AppIcon name="loader" class="size-6 animate-spin" />
      <span class="sr-only">Carregando…</span>
    </span>
  </div>
</template>
