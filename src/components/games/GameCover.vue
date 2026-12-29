<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const {
  title,
  url,
  size = 'md',
} = defineProps<{
  title: string
  url?: string | null
  size?: 'sm' | 'md' | 'lg'
}>()

const PALETTE = [
  'bg-blue-700',
  'bg-rose-700',
  'bg-emerald-700',
  'bg-violet-700',
  'bg-amber-700',
  'bg-cyan-700',
  'bg-fuchsia-700',
  'bg-teal-700',
]
const SIZES = {
  sm: 'size-11 rounded-lg text-sm',
  md: 'w-full aspect-[3/4] rounded-xl text-2xl',
  lg: 'w-24 aspect-[3/4] rounded-xl text-3xl sm:w-32',
}

/** A mesma cor sempre para o mesmo título. */
const color = computed(() => {
  const hash = [...title].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) >>> 0, 0)

  return PALETTE[hash % PALETTE.length]
})
const initials = computed(() =>
  title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => [...word][0]!.toUpperCase())
    .join(''),
)

const broken = ref(false)
watch(
  () => url,
  () => (broken.value = false),
)
</script>

<template>
  <div
    class="relative flex shrink-0 items-end overflow-hidden p-2.5 font-semibold text-white/95"
    :class="[color, SIZES[size]]"
    aria-hidden="true"
  >
    {{ initials }}
    <img
      v-if="url && !broken"
      :src="url"
      alt=""
      loading="lazy"
      referrerpolicy="no-referrer"
      class="absolute inset-0 size-full object-cover"
      @error="broken = true"
    />
  </div>
</template>
