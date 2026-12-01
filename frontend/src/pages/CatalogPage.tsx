import { useState, type FormEvent } from 'react'

import { useAppDispatch } from '../app/hooks'
import { useCreateProductMutation, useGetProductsQuery } from '../app/api'
import { addToCart } from '../features/cart/cartSlice'
import { addToast } from '../features/ui/uiSlice'
import { getErrorMessage } from '../lib/errors'
import { formatMoney } from '../lib/format'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import Spinner from '../components/Spinner'
import { IconBox, IconCart, IconPlus } from '../components/Icons'

export default function CatalogPage() {
  const dispatch = useAppDispatch()
  const { data: products = [], isLoading, isError, refetch, isFetching } =
    useGetProductsQuery(undefined, { pollingInterval: 15000 })
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation()

  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')

  const resetForm = () => {
    setName('')
    setPrice('')
    setDescription('')
  }

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault()
    try {
      await createProduct({
        name: name.trim(),
        price: Number(price),
        description: description.trim(),
      }).unwrap()
      dispatch(addToast({ type: 'success', message: 'Товар добавлен в каталог' }))
      resetForm()
      setModalOpen(false)
    } catch (error) {
      dispatch(addToast({ type: 'error', message: getErrorMessage(error) }))
    }
  }

  const handleAddToCart = (product: (typeof products)[number]) => {
    dispatch(addToCart(product))
    dispatch(
      addToast({ type: 'success', message: `«${product.name}» в корзине` }),
    )
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Каталог</h2>
          <p>Выбирайте товары и добавляйте их в корзину для оформления заказа.</p>
        </div>
        <div className="page-actions">
          <button
            className="btn btn-ghost"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Обновить
          </button>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <IconPlus width={16} height={16} />
            Добавить товар
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="product-grid">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div className="product-card skeleton-card" key={i} />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title="Не удалось загрузить каталог"
          description="Проверьте, что сервис каталога запущен."
          action={
            <button className="btn btn-ghost" onClick={() => refetch()}>
              Повторить
            </button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="Каталог пуст"
          description="Добавьте первый товар, чтобы начать продажи."
          icon={<IconBox width={24} height={24} />}
          action={
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <IconPlus width={16} height={16} />
              Добавить товар
            </button>
          }
        />
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-top">
                <span className="product-avatar">
                  {product.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="product-price">{formatMoney(product.price)}</span>
              </div>
              <h3 className="product-name">{product.name}</h3>
              <p className="product-desc">{product.description || 'Без описания'}</p>
              <button
                className="btn btn-primary btn-block"
                onClick={() => handleAddToCart(product)}
              >
                <IconCart width={16} height={16} />
                В корзину
              </button>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        title="Новый товар"
        onClose={() => setModalOpen(false)}
      >
        <form className="form" onSubmit={handleCreate}>
          <label className="field">
            <span>Название</span>
            <input
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Например, Кофемашина"
              required
            />
          </label>
          <label className="field">
            <span>Цена, ₽</span>
            <input
              className="input"
              type="number"
              min={1}
              step={1}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="1000"
              required
            />
          </label>
          <label className="field">
            <span>Описание</span>
            <textarea
              className="input textarea"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Краткое описание товара"
              rows={3}
            />
          </label>
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setModalOpen(false)}
            >
              Отмена
            </button>
            <button className="btn btn-primary" type="submit" disabled={isCreating}>
              {isCreating ? <Spinner label="Сохранение…" /> : 'Создать товар'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
