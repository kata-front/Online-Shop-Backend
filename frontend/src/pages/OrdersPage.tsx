import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { useCreateOrderMutation, useGetOrdersQuery } from '../app/api'
import {
  clearCart,
  decrement,
  increment,
  removeLine,
} from '../features/cart/cartSlice'
import { addToast } from '../features/ui/uiSlice'
import { getErrorMessage } from '../lib/errors'
import { formatDate, formatMoney, shortId } from '../lib/format'
import EmptyState from '../components/EmptyState'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'
import { IconCart, IconReceipt } from '../components/Icons'

export default function OrdersPage() {
  const dispatch = useAppDispatch()
  const lines = useAppSelector((state) => state.cart.lines)
  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation()
  const { data: orders = [], isLoading, refetch, isFetching } = useGetOrdersQuery(
    undefined,
    { pollingInterval: 5000 },
  )
  const [expanded, setExpanded] = useState<string | null>(null)

  const cartTotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

  const handleCheckout = async () => {
    if (lines.length === 0) return
    try {
      const order = await createOrder({
        items: lines.map((line) => ({
          product_id: line.productId,
          quantity: line.quantity,
        })),
      }).unwrap()
      dispatch(clearCart())
      dispatch(
        addToast({
          type: 'success',
          message: `Заказ #${shortId(order.id)} оформлен`,
        }),
      )
    } catch (error) {
      dispatch(addToast({ type: 'error', message: getErrorMessage(error) }))
    }
  }

  const sortedOrders = orders.slice().reverse()

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Заказы</h2>
          <p>Оформляйте корзину и следите за статусами оплат в реальном времени.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => refetch()} disabled={isFetching}>
          Обновить
        </button>
      </div>

      <div className="orders-layout">
        <section className="card cart-card">
          <header className="card-head">
            <h3>
              <IconCart width={18} height={18} /> Корзина
            </h3>
            <span className="muted small">{lines.length} поз.</span>
          </header>

          {lines.length === 0 ? (
            <EmptyState
              title="Корзина пуста"
              description="Добавьте товары из каталога."
              icon={<IconCart width={22} height={22} />}
              action={
                <Link to="/catalog" className="btn btn-primary btn-sm">
                  В каталог
                </Link>
              }
            />
          ) : (
            <>
              <ul className="cart-list">
                {lines.map((line) => (
                  <li className="cart-line" key={line.productId}>
                    <div className="cart-line-info">
                      <span className="cart-line-name">{line.name}</span>
                      <span className="muted small">{formatMoney(line.price)}</span>
                    </div>
                    <div className="qty">
                      <button
                        className="qty-btn"
                        onClick={() => dispatch(decrement(line.productId))}
                        aria-label="Уменьшить"
                      >
                        −
                      </button>
                      <span className="qty-value">{line.quantity}</span>
                      <button
                        className="qty-btn"
                        onClick={() => dispatch(increment(line.productId))}
                        aria-label="Увеличить"
                      >
                        +
                      </button>
                    </div>
                    <span className="cart-line-sum">
                      {formatMoney(line.price * line.quantity)}
                    </span>
                    <button
                      className="icon-btn danger"
                      onClick={() => dispatch(removeLine(line.productId))}
                      aria-label="Удалить"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Итого</span>
                  <strong>{formatMoney(cartTotal)}</strong>
                </div>
                <button
                  className="btn btn-primary btn-block"
                  onClick={handleCheckout}
                  disabled={isCreating}
                >
                  {isCreating ? <Spinner label="Оформляем…" /> : 'Оформить заказ'}
                </button>
              </div>
            </>
          )}
        </section>

        <section className="card">
          <header className="card-head">
            <h3>
              <IconReceipt width={18} height={18} /> История заказов
            </h3>
            <span className="muted small">авто-обновление</span>
          </header>

          {isLoading ? (
            <div className="skeleton-list">
              {[0, 1, 2].map((i) => (
                <div className="skeleton-row" key={i} />
              ))}
            </div>
          ) : sortedOrders.length === 0 ? (
            <EmptyState
              title="Заказов пока нет"
              description="Оформите первый заказ из корзины."
              icon={<IconReceipt width={22} height={22} />}
            />
          ) : (
            <ul className="order-list">
              {sortedOrders.map((order) => {
                const isOpen = expanded === order.id
                return (
                  <li className="order-row" key={order.id}>
                    <button
                      className="order-summary"
                      onClick={() => setExpanded(isOpen ? null : order.id)}
                    >
                      <span className="order-id mono">#{shortId(order.id)}</span>
                      <span className="muted small">{formatDate(order.created_at)}</span>
                      <StatusBadge status={order.status} />
                      <strong className="order-total">
                        {formatMoney(order.total_amount)}
                      </strong>
                      <span className={`chevron ${isOpen ? 'open' : ''}`}>⌄</span>
                    </button>

                    {isOpen ? (
                      <div className="order-detail">
                        <ul className="order-items">
                          {order.items.map((item) => (
                            <li key={item.product_id}>
                              <span>
                                {item.product_name}{' '}
                                <span className="muted">× {item.quantity}</span>
                              </span>
                              <span>{formatMoney(item.unit_price * item.quantity)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
