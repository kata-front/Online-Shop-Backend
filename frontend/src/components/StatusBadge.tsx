const STATUS_MAP: Record<string, { label: string; tone: string }> = {
  created: { label: 'Создан', tone: 'info' },
  'not-reading': { label: 'Новое', tone: 'info' },
  paid: { label: 'Оплачен', tone: 'success' },
  succeeded: { label: 'Успешно', tone: 'success' },
  suceeded: { label: 'Успешно', tone: 'success' },
  failed: { label: 'Ошибка', tone: 'danger' },
  cancelled: { label: 'Отменён', tone: 'danger' },
}

export default function StatusBadge({ status }: { status: string }) {
  const normalized = (status ?? '').toLowerCase()
  const meta = STATUS_MAP[normalized] ?? { label: status, tone: 'neutral' }
  return <span className={`badge badge-${meta.tone}`}>{meta.label}</span>
}
