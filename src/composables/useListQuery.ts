import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/** Busca, ordenação e página na URL, para sobreviverem ao voltar e ao recarregar. */
export function useListQuery<S extends string>(sorts: Record<S, string>, defaultSort: S) {
  const route = useRoute()
  const router = useRouter()
  const text = (name: string) => {
    const value = route.query[name]

    return typeof value === 'string' ? value : ''
  }

  const search = ref(text('search'))
  const page = computed(() => Number(text('page')) || 1)
  const sort = computed<S>({
    get: () => (Object.hasOwn(sorts, text('sort')) ? (text('sort') as S) : defaultSort),
    set: (value) => replace({ sort: value === defaultSort ? undefined : value }),
  })
  const isFiltered = computed(() => search.value.trim() !== '' || sort.value !== defaultSort)

  /** Mudar qualquer filtro volta à primeira página. */
  function replace(changes: Record<string, string | undefined>) {
    router.replace({ query: { ...route.query, page: undefined, ...changes } })
  }

  watch(search, (value) => {
    if (value.trim() !== text('search')) replace({ search: value.trim() || undefined })
  })

  // Voltar no navegador muda a URL sem passar pelo campo.
  watch(
    () => text('search'),
    (value) => {
      if (value !== search.value.trim()) search.value = value
    },
  )

  function clear() {
    search.value = ''
    replace({ search: undefined, sort: undefined })
  }

  return { text, search, sort, page, isFiltered, clear }
}
