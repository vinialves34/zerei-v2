<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import GameCover from '@/components/games/GameCover.vue'
import RatingStars from '@/components/games/RatingStars.vue'
import StatusBadge from '@/components/games/StatusBadge.vue'
import AppPage from '@/components/layout/AppPage.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import AppPill from '@/components/ui/AppPill.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import FieldError from '@/components/ui/FieldError.vue'
import { useSubmit } from '@/composables/useSubmit'
import { formatDate } from '@/domain/dates'
import { COMPLETION_LEVELS, PLATFORMS } from '@/domain/enums'
import { listPlaythroughs } from '@/domain/playthroughs'
import { countLabel } from '@/domain/text'
import type { Game } from '@/domain/types'
import { useFlashStore } from '@/stores/flash'
import { useLibraryStore } from '@/stores/library'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ id: string }>()

const router = useRouter()
const library = useLibraryStore()
const flash = useFlashStore()
const { busy, failure, submit } = useSubmit()

/** Mantém o jogo na tela enquanto a remoção é gravada. */
const removing = ref<Game>()
const game = computed(() => library.gamesById.get(props.id) ?? removing.value)
const playthroughs = computed(() =>
  listPlaythroughs(library.playthroughsByGame.get(props.id) ?? []),
)

async function remove() {
  if (!confirm('Remover este jogo e todas as suas zeradas?')) return

  removing.value = game.value

  if (await submit(() => library.deleteGame(props.id))) {
    flash.showAfterNavigation('Jogo removido.')
    router.push({ name: 'games' })
  }
}
</script>

<template>
  <NotFoundView v-if="!game" />
  <AppPage v-else :title="game.title" hide-header>
    <RouterLink
      :to="{ name: 'games' }"
      class="mb-4 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-ink"
    >
      <AppIcon name="arrow-left" class="size-4" />Jogos
    </RouterLink>

    <div class="flex items-start gap-4 sm:gap-6">
      <GameCover :title="game.title" :url="game.coverUrl" size="lg" />
      <div class="min-w-0 flex-1">
        <StatusBadge :status="game.status" />
        <h1 class="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-3xl">
          {{ game.title }}
        </h1>
        <p class="mt-1 text-sm text-muted">{{ countLabel(playthroughs.length) }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <AppButton :to="{ name: 'playthrough-create', query: { jogo: game.id } }">
            <AppIcon name="plus" class="size-4" />Registrar zerada
          </AppButton>
          <AppButton :to="{ name: 'game-edit', params: { id: game.id } }" variant="secondary">
            <AppIcon name="pencil" class="size-4" />Editar
          </AppButton>
        </div>
      </div>
    </div>

    <section class="mt-8">
      <h2 class="mb-3 text-lg font-semibold">Zeradas</h2>
      <AppCard class="divide-y divide-line">
        <div
          v-for="playthrough in playthroughs"
          :key="playthrough.id"
          class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3"
        >
          <div class="min-w-0">
            <div class="font-medium">{{ formatDate(playthrough.completedAt) }}</div>
            <div class="mt-1 flex flex-wrap gap-1.5">
              <AppPill>{{ PLATFORMS[playthrough.platform] }}</AppPill>
              <AppPill>{{ COMPLETION_LEVELS[playthrough.completionLevel].label }}</AppPill>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <RatingStars :value="playthrough.rating" />
            <RouterLink
              :to="{ name: 'playthrough-edit', params: { id: playthrough.id } }"
              class="inline-flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-ink"
              :aria-label="`Editar zerada de ${formatDate(playthrough.completedAt)}`"
            >
              <AppIcon name="pencil" class="size-4" />
            </RouterLink>
          </div>
        </div>
        <EmptyState
          v-if="!playthroughs.length"
          title="Este jogo ainda não foi zerado"
          description="Registre a zerada quando terminar."
        />
      </AppCard>
    </section>

    <section class="mt-10 border-t border-line pt-6">
      <AppButton variant="ghost" class="text-danger!" :disabled="busy" @click="remove">
        <AppIcon name="trash" class="size-4" />Remover jogo
      </AppButton>
      <FieldError :message="failure" />
    </section>
  </AppPage>
</template>
