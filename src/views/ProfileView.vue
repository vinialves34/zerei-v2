<script setup lang="ts">
import { computed } from 'vue'
import AppPage from '@/components/layout/AppPage.vue'
import AchievementList from '@/components/progress/AchievementList.vue'
import LevelCard from '@/components/progress/LevelCard.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import { achievements } from '@/domain/achievements'
import { totalPoints } from '@/domain/levels'
import { useAuthStore } from '@/stores/auth'
import { useLibraryStore } from '@/stores/library'

const auth = useAuthStore()
const library = useLibraryStore()
const year = library.currentYear()

const yearPoints = computed(() => totalPoints(library.playthroughs, library.goals, year))
const unlocked = computed(() => achievements(library.playthroughs))
</script>

<template>
  <AppPage title="Perfil">
    <div class="max-w-xl space-y-6">
      <LevelCard :level="library.level" :year="year" :year-points="yearPoints" />
      <AchievementList :achievements="unlocked" />
      <AppCard class="p-5 sm:p-6">
        <h2 class="text-lg font-semibold tracking-tight">Conta Google</h2>
        <p class="mt-3 text-sm font-medium">{{ auth.user?.displayName }}</p>
        <p class="text-sm text-muted">{{ auth.user?.email }}</p>
        <AppButton variant="secondary" class="mt-4" @click="auth.signOut">Sair</AppButton>
      </AppCard>
    </div>
  </AppPage>
</template>
