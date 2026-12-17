import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { services } from '@/services'
import type { PropertyFilters } from '@/types'
import { useSession } from '@/app/session'

export const useFeatured = () =>
  useQuery({ queryKey: ['properties', 'featured'], queryFn: services.properties.featured })
export const useRecommendations = () => {
  const { user } = useSession()
  return useQuery({
    queryKey: ['properties', 'recommendations', user?.id ?? 'anon'],
    queryFn: services.properties.recommendations,
  })
}
export const useProperties = (filters: PropertyFilters) =>
  useQuery({
    queryKey: ['properties', 'list', filters],
    queryFn: () => services.properties.list(filters),
    placeholderData: (prev) => prev,
  })
export const useProperty = (id: string) =>
  useQuery({
    queryKey: ['properties', id],
    queryFn: () => services.properties.get(id),
    retry: false,
  })
export const useSimilar = (id: string) =>
  useQuery({
    queryKey: ['properties', 'similar', id],
    queryFn: () => services.properties.similar(id),
  })
export const useAreas = () =>
  useQuery({
    queryKey: ['properties', 'areas'],
    queryFn: services.properties.areas,
    staleTime: 60_000,
  })

export const useSavedIds = () => {
  const { user } = useSession()
  return useQuery({
    queryKey: ['saved', 'ids', user?.id],
    queryFn: services.saved.ids,
    enabled: !!user,
  })
}
export const useSavedList = () =>
  useQuery({ queryKey: ['saved', 'list'], queryFn: services.saved.list })

export function useToggleSave() {
  const qc = useQueryClient()
  const { user } = useSession()
  return useMutation({
    mutationFn: services.saved.toggle,
    onMutate: async (id: string) => {
      const key = ['saved', 'ids', user?.id]
      await qc.cancelQueries({ queryKey: key })
      const prev = qc.getQueryData<string[]>(key) ?? []
      qc.setQueryData(key, prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])
      return { prev, key }
    },
    onError: (_e, _id, ctx) => ctx && qc.setQueryData(ctx.key, ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['saved'] }),
  })
}

export const useUnread = () => {
  const { user } = useSession()
  return useQuery({
    queryKey: ['messages', 'unread', user?.id],
    queryFn: services.messages.unreadCount,
    enabled: !!user,
    refetchInterval: 5000,
  })
}
export const useNotificationCount = () => {
  const { user } = useSession()
  return useQuery({
    queryKey: ['notifications', 'count', user?.id],
    queryFn: services.notifications.unreadCount,
    enabled: !!user,
  })
}
