<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'
import AppButton from '../ui/AppButton.vue'
import AppIcon from '../ui/AppIcon.vue'
import type { IconName } from '../ui/icons'
import AppLogo from '../ui/AppLogo.vue'
import ThemeToggle from '../ui/ThemeToggle.vue'

const LINKS: { name: string; section: string; label: string; icon: IconName }[] = [
  { name: 'dashboard', section: 'dashboard', label: 'Painel', icon: 'dashboard' },
  { name: 'playthroughs', section: 'playthroughs', label: 'Zeradas', icon: 'trophy' },
  { name: 'games', section: 'games', label: 'Meus jogos', icon: 'library' },
  { name: 'years', section: 'years', label: 'Registros por anos', icon: 'calendar' },
]

const route = useRoute()
const auth = useAuthStore()
const library = useLibraryStore()

const name = computed(() => auth.user?.displayName || auth.user?.email || '')
const initial = computed(() => name.value.charAt(0).toUpperCase())
const levelLabel = computed(() => `Nv. ${library.level.level} · ${library.level.title}`)

const menuOpen = ref(false)
const menu = useTemplateRef('menu')
const closeOutside = (event: MouseEvent) => {
  if (!menu.value?.contains(event.target as Node)) menuOpen.value = false
}

onMounted(() => document.addEventListener('click', closeOutside))
onBeforeUnmount(() => document.removeEventListener('click', closeOutside))
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface p-4 lg:flex"
  >
    <RouterLink
      :to="{ name: 'dashboard' }"
      class="flex items-center gap-3 px-2 pb-6 pt-1 text-lg font-semibold"
    >
      <AppLogo />Zerei
    </RouterLink>

    <nav class="flex flex-col gap-1" aria-label="Principal">
      <RouterLink
        v-for="link in LINKS"
        :key="link.name"
        :to="{ name: link.name }"
        class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        :class="
          route.meta.section === link.section
            ? 'bg-surface-2 text-ink'
            : 'text-muted hover:bg-surface-2/60 hover:text-ink'
        "
      >
        <AppIcon
          :name="link.icon"
          :class="{ 'text-accent': route.meta.section === link.section }"
        />
        {{ link.label }}
      </RouterLink>
    </nav>

    <AppButton :to="{ name: 'playthrough-create' }" class="mt-6">
      <AppIcon name="plus" class="size-4" />Registrar zerada
    </AppButton>

    <div class="mt-auto flex items-center gap-1 border-t border-line pt-4">
      <RouterLink
        :to="{ name: 'profile' }"
        class="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-2 transition hover:bg-surface-2"
        title="Perfil"
      >
        <span
          class="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-medium"
          >{{ initial }}</span
        >
        <span class="min-w-0">
          <span class="block truncate text-sm">{{ name }}</span>
          <span class="block truncate text-xs text-muted">{{ levelLabel }}</span>
        </span>
      </RouterLink>
      <ThemeToggle />
      <button
        type="button"
        class="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Sair"
        title="Sair"
        @click="auth.signOut"
      >
        <AppIcon name="logout" />
      </button>
    </div>
  </aside>

  <header
    class="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden"
  >
    <RouterLink :to="{ name: 'dashboard' }" class="flex items-center gap-2.5 font-semibold">
      <AppLogo />Zerei
    </RouterLink>

    <div class="flex items-center gap-1">
      <ThemeToggle />
      <div ref="menu" class="relative" @keydown.escape="menuOpen = false">
        <button
          type="button"
          class="flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-label="Menu do usuário"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          {{ initial }}
        </button>
        <div
          v-if="menuOpen"
          class="absolute end-0 z-50 mt-2 w-48 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-lg"
          @click="menuOpen = false"
        >
          <div class="border-b border-line px-4 py-2 text-xs text-muted">
            <span class="block truncate">{{ auth.user?.email }}</span>
            <span class="mt-0.5 block text-ink">{{ levelLabel }}</span>
          </div>
          <RouterLink
            :to="{ name: 'profile' }"
            class="flex items-center gap-2 px-4 py-2 text-sm transition hover:bg-surface-2"
          >
            <AppIcon name="user" class="size-4" />Perfil
          </RouterLink>
          <button
            type="button"
            class="flex w-full cursor-pointer items-center gap-2 px-4 py-2 text-sm transition hover:bg-surface-2"
            @click="auth.signOut"
          >
            <AppIcon name="logout" class="size-4" />Sair
          </button>
        </div>
      </div>
    </div>
  </header>

  <div class="lg:pl-60">
    <main class="mx-auto w-full max-w-5xl px-4 pb-8 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-10">
      <slot />
    </main>
    <footer class="mx-auto w-full max-w-5xl px-4 pb-28 text-xs text-muted sm:px-6 lg:px-8 lg:pb-8">
      Capas de jogos por
      <a
        href="https://rawg.io"
        target="_blank"
        rel="noopener"
        class="underline transition hover:text-ink"
        >RAWG</a
      >
    </footer>
  </div>

  <RouterLink
    v-if="route.meta.floatingAction"
    :to="{ name: 'playthrough-create' }"
    class="fixed bottom-20 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-accent text-accent-ink shadow-lg shadow-black/30 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-app lg:hidden"
    aria-label="Registrar zerada"
  >
    <AppIcon name="plus" class="size-6" />
  </RouterLink>

  <nav
    class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    aria-label="Principal"
  >
    <RouterLink
      v-for="link in LINKS"
      :key="link.name"
      :to="{ name: link.name }"
      class="flex flex-col items-center gap-1 py-2.5 text-center text-[11px] font-medium transition"
      :class="route.meta.section === link.section ? 'text-accent' : 'text-muted hover:text-ink'"
    >
      <AppIcon :name="link.icon" />{{ link.label }}
    </RouterLink>
  </nav>
</template>
