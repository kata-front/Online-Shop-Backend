interface ApiErrorLike {
  status?: number | string
  data?: unknown
}

function isApiError(value: unknown): value is ApiErrorLike {
  return typeof value === 'object' && value !== null && 'status' in value
}

export function getErrorMessage(error: unknown, fallback = 'Что-то пошло не так'): string {
  if (!isApiError(error)) return fallback

  const data = error.data
  if (typeof data === 'string' && data.trim()) return data

  if (data && typeof data === 'object' && 'detail' in data) {
    const detail = (data as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) {
      return detail
        .map((item) =>
          typeof item === 'object' && item && 'msg' in item
            ? String((item as { msg: unknown }).msg)
            : String(item),
        )
        .join(', ')
    }
  }

  if (error.status === 401) return 'Требуется авторизация'
  if (error.status === 404) return 'Не найдено'
  if (error.status === 503) return 'Сервис временно недоступен'

  return fallback
}
