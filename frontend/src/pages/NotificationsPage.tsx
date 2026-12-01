import { useGetNotificationsQuery } from '../app/api'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { IconBell } from '../components/Icons'
import { formatDate, shortId } from '../lib/format'

export default function NotificationsPage() {
  const { data: notifications = [], isLoading, isError, refetch, isFetching } =
    useGetNotificationsQuery(undefined, { pollingInterval: 5000 })

  const sorted = notifications.slice().reverse()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Уведомления</h2>
          <p>Автоматические события из очереди RabbitMQ по вашим заказам.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => refetch()} disabled={isFetching}>
          Обновить
        </button>
      </div>

      {isLoading ? (
        <div className="skeleton-list">
          {[0, 1, 2, 3].map((i) => (
            <div className="skeleton-row" key={i} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Не удалось загрузить уведомления"
          description="Проверьте, что сервис уведомлений доступен."
          action={
            <button className="btn btn-ghost" onClick={() => refetch()}>
              Повторить
            </button>
          }
        />
      ) : sorted.length === 0 ? (
        <EmptyState
          title="Уведомлений пока нет"
          description="Они появятся после оформления и оплаты заказа."
          icon={<IconBell width={24} height={24} />}
        />
      ) : (
        <ul className="notification-list">
          {sorted.map((item) => (
            <li className="notification-item" key={item.id}>
              <span className="notif-ico">
                <IconBell width={18} height={18} />
              </span>
              <div className="notif-body">
                <div className="notif-title">
                  Статус заказа <span className="mono">#{shortId(item.order_id)}</span>{' '}
                  обновлён
                </div>
                <div className="muted small">{formatDate(item.created_at)}</div>
              </div>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
