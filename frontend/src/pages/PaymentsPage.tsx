import { useGetPaymentsQuery } from '../app/api'
import EmptyState from '../components/EmptyState'
import StatusBadge from '../components/StatusBadge'
import { IconCard } from '../components/Icons'
import { formatDate, formatMoney, shortId } from '../lib/format'

export default function PaymentsPage() {
  const { data: payments = [], isLoading, isError, refetch, isFetching } =
    useGetPaymentsQuery(undefined, { pollingInterval: 5000 })

  const sorted = payments.slice().reverse()
  const succeeded = payments.filter((payment) =>
    payment.status.toLowerCase().startsWith('suc'),
  )
  const total = succeeded.reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Платежи</h2>
          <p>Проведённые транзакции платёжного сервиса.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => refetch()} disabled={isFetching}>
          Обновить
        </button>
      </div>

      <div className="stat-grid two">
        <div className="stat-card tone-emerald">
          <div className="stat-icon">
            <IconCard />
          </div>
          <div className="stat-body">
            <span className="stat-label">Оплачено</span>
            <span className="stat-value">{formatMoney(total)}</span>
            <span className="stat-hint">{succeeded.length} успешных платежей</span>
          </div>
        </div>
        <div className="stat-card tone-indigo">
          <div className="stat-icon">
            <IconCard />
          </div>
          <div className="stat-body">
            <span className="stat-label">Всего платежей</span>
            <span className="stat-value">{payments.length}</span>
            <span className="stat-hint">включая обработку</span>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="skeleton-list">
          {[0, 1, 2].map((i) => (
            <div className="skeleton-row" key={i} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Не удалось загрузить платежи"
          description="Проверьте, что платёжный сервис доступен."
          action={
            <button className="btn btn-ghost" onClick={() => refetch()}>
              Повторить
            </button>
          }
        />
      ) : sorted.length === 0 ? (
        <EmptyState
          title="Платежей пока нет"
          description="Платёж создаётся автоматически при оформлении заказа."
          icon={<IconCard width={24} height={24} />}
        />
      ) : (
        <div className="card table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Платёж</th>
                <th>Заказ</th>
                <th>Дата</th>
                <th>Статус</th>
                <th className="ta-right">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((payment) => (
                <tr key={payment.id}>
                  <td className="mono">#{shortId(payment.id)}</td>
                  <td className="mono muted">#{shortId(payment.order_id)}</td>
                  <td className="muted">{formatDate(payment.created_at)}</td>
                  <td>
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="ta-right">
                    <strong>{formatMoney(payment.amount)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
