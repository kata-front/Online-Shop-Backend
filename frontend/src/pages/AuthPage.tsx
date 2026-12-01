import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { useLoginMutation, useRegisterMutation } from '../app/api'
import { setCredentials } from '../features/auth/authSlice'
import { addToast } from '../features/ui/uiSlice'
import { getErrorMessage } from '../lib/errors'
import Spinner from '../components/Spinner'
import { IconBox, IconReceipt, IconSpark } from '../components/Icons'

type Mode = 'login' | 'register'

export default function AuthPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const token = useAppSelector((state) => state.auth.token)

  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [login, { isLoading: isLoggingIn }] = useLoginMutation()
  const [register, { isLoading: isRegistering }] = useRegisterMutation()

  if (token) return <Navigate to="/" replace />

  const isLoading = isLoggingIn || isRegistering
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    try {
      const action = mode === 'login' ? login : register
      const result = await action({ email, password }).unwrap()
      dispatch(setCredentials(result))
      dispatch(
        addToast({
          type: 'success',
          message: mode === 'login' ? 'С возвращением!' : 'Аккаунт создан',
        }),
      )
      navigate(from, { replace: true })
    } catch (error) {
      dispatch(addToast({ type: 'error', message: getErrorMessage(error) }))
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-mark lg">
            <IconReceipt width={22} height={22} />
          </span>
          <span className="brand-text lg">
            Order<strong>Flow</strong>
          </span>
        </div>

        <h2>
          Управляйте заказами
          <br />
          <span className="grad-text">в одном месте</span>
        </h2>
        <p className="auth-lead">
          Каталог, оформление заказов, автоматические уведомления и аналитика
          платежей — собрано в единой панели.
        </p>

        <ul className="auth-features">
          <li>
            <span className="feature-ico">
              <IconBox width={16} height={16} />
            </span>
            Каталог с моментами обновления остатков
          </li>
          <li>
            <span className="feature-ico">
              <IconReceipt width={16} height={16} />
            </span>
            Оформление заказа в пару кликов
          </li>
          <li>
            <span className="feature-ico">
              <IconSpark width={16} height={16} />
            </span>
            Живая аналитика оплат и событий
          </li>
        </ul>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
              type="button"
            >
              Вход
            </button>
            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => setMode('register')}
              type="button"
            >
              Регистрация
            </button>
          </div>

          <h2 className="auth-card-title">
            {mode === 'login' ? 'Вход в аккаунт' : 'Создать аккаунт'}
          </h2>
          <p className="auth-card-sub">
            {mode === 'login'
              ? 'Введите e-mail и пароль, чтобы продолжить.'
              : 'Пароль должен содержать минимум 8 символов.'}
          </p>

          <form onSubmit={submit} className="form">
            <label className="field">
              <span>E-mail</span>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>Пароль</span>
              <input
                type="password"
                className="input"
                placeholder="Минимум 8 символов"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </label>

            <button className="btn btn-primary btn-block" type="submit" disabled={isLoading}>
              {isLoading ? (
                <Spinner label="Подождите…" />
              ) : mode === 'login' ? (
                'Войти'
              ) : (
                'Зарегистрироваться'
              )}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? 'Нет аккаунта?' : 'Уже есть аккаунт?'}{' '}
            <button
              type="button"
              className="link"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Создать' : 'Войти'}
            </button>
          </p>
        </div>
      </section>
    </div>
  )
}
