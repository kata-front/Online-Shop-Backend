import { Link } from 'react-router-dom'

import {
  useGetEventsQuery,
  useGetNotificationsQuery,
  useGetOrdersQuery,
  useGetProductsQuery,
} from '../app/api'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import { IconBell, IconBox, IconReceipt, IconTrend } from '../components/Icons'
import { formatDate, formatMoney, shortId } from '../lib/format'

export default function DashboardPage() {
  const ordersQuery = useGetOrdersQuery(undefined, { pollingInterval: 5000 })
  const productsQuery = useGetProductsQuery(undefined, { pollingInterval: 15000 })
  const notificationsQuery = useGetNotificationsQuery(undefined, { pollingInterval: 8000 })
  const eventsQuery = useGetEventsQuery(10, { pollingInterval: 8000 })

  const orders = ordersQuery.data ?? []
  const paidOrders = orders.filter((order) => order.status.toLowerCase() === 'paid')
  const revenue = paidOrders.reduce((sum, order) => sum + order.total_amount, 0)
  const events = (eventsQuery.data ?? []).slice().reverse()

  const stats = [
    {
      label: 'Всего заказов',
      value: String(orders.length),
      hint: `${paidOrders.length} оплачено`,
      icon: IconReceipt,
      tone: 'indigo',
    },
    {
      label: 'Выручка',
      value: formatMoney(revenue),
      hint: 'по оплаченным заказам',
      icon: IconTrend,
      tone: 'emerald',
    },
    {
      label: 'Товаров в каталоге',
      value: String(productsQuery.data?.length ?? 0),
      hint: 'активных позиций',
      icon: IconBox,
      tone: 'violet',
    },
    {
      label: 'Уведомлений',
      value: String(notificationsQuery.data?.length ?? 0),
      hint: 'создано автоматически',
      icon: IconBell,
      tone: 'amber',
    },
  ]

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Обзор</h2>
          <p>Сводка по заказам, каталогу и событиям оплат в реальном времени.</p>
        </div>
        <Link to="/catalog" className="btn btn-primary">
          Перейти в каталог
        </Link>
      </div>

      <div className="stat-grid">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div className={`stat-card tone-${tone}`} key={label}>
            <div className="stat-icon">
              <Icon />
            </div>
            <div className="stat-body">
              <span className="stat-label">{label}</span>
              <span className="stat-value">{value}</span>
              <span className="stat-hint">{hint}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <section className="card">
          <header className="card-head">
            <h3>Последние заказы</h3>
            <Link className="link" to="/orders">
              Все заказы
            </Link>
          </header>

          {ordersQuery.isLoading ? (
            <div className="skeleton-list">
              {[0, 1, 2].map((i) => (
                <div className="skeleton-row" key={i} />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              title="Заказов пока нет"
              description="Создайте первый заказ из каталога."
              icon={<IconReceipt width={22} height={22} />}
            />
          ) : (
            <ul className="mini-orders">
              {orders
                .slice()
                .reverse()
                .slice(0, 5)
                .map((order) => (
                  <li key={order.id} className="mini-order">
                    <div className="mini-order-id">
                      <span className="mono">#{shortId(order.id)}</span>
                      <span className="muted">{formatDate(order.created_at)}</span>
                    </div>
                    <div className="mini-order-right">
                      <StatusBadge status={order.status} />
                      <strong>{formatMoney(order.total_amount)}</strong>
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>

        <section className="card">
          <header className="card-head">
            <h3>События оплат</h3>
            <span className="muted small">Kafka → MongoDB</span>
          </header>

          {eventsQuery.isLoading ? (
            <div className="skeleton-list">
              {[0, 1, 2].map((i) => (
                <div className="skeleton-row" key={i} />
              ))}
            </div>
          ) : events.length === 0 ? (
            <EmptyState
              title="Событий нет"
              description="Здесь появятся события после оплаты заказа."
              icon={<IconTrend width={22} height={22} />}
            />
          ) : (
            <ul className="event-list">
              {events.slice(0, 6).map((event) => (
                <li key={event.event_id} className="event-item">
                  <span className="event-dot" />
                  <div>
                    <div className="event-title">
                      Оплата <span className="mono">#{shortId(event.order_id)}</span>
                    </div>
                    <div className="muted small">{formatDate(event.created_at)}</div>
                  </div>
                  <strong className="event-amount">
                    {formatMoney(Number(event.amount))}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
