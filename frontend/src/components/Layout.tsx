import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'

import { useAppDispatch, useAppSelector } from '../app/hooks'
import { logout } from '../features/auth/authSlice'
import Toasts from './Toasts'
import {
  IconBell,
  IconBox,
  IconCard,
  IconCart,
  IconClose,
  IconDashboard,
  IconLogout,
  IconMenu,
  IconReceipt,
} from './Icons'

const NAV_ITEMS = [
  { to: '/', label: 'Обзор', icon: IconDashboard },
  { to: '/catalog', label: 'Каталог', icon: IconBox },
  { to: '/orders', label: 'Заказы', icon: IconReceipt },
  { to: '/notifications', label: 'Уведомления', icon: IconBell },
  { to: '/payments', label: 'Платежи', icon: IconCard },
]

export default function Layout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAppSelector((state) => state.auth.user)
  const cartCount = useAppSelector((state) =>
    state.cart.lines.reduce((total, line) => total + line.quantity, 0),
  )
  const [navOpen, setNavOpen] = useState(false)

  const current = NAV_ITEMS.find((item) => item.to === location.pathname)
  const title = current?.label ?? 'OrderFlow'

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <div className={`shell ${navOpen ? 'nav-open' : ''}`}>
      <div className="nav-scrim" onClick={() => setNavOpen(false)} />

      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <IconDashboard width={18} height={18} />
          </span>
          <span className="brand-text">
            Order<strong>Flow</strong>
          </span>
          <button
            className="icon-btn sidebar-close"
            onClick={() => setNavOpen(false)}
            aria-label="Закрыть меню"
          >
            <IconClose />
          </button>
        </div>

        <nav className="nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setNavOpen(false)}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="avatar">{user?.email?.[0]?.toUpperCase() ?? 'U'}</span>
            <span className="user-meta">
              <span className="user-email">{user?.email}</span>
              <span className="user-role">Клиент</span>
            </span>
          </div>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout}>
            <IconLogout width={16} height={16} />
            Выйти
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button
            className="icon-btn menu-btn"
            onClick={() => setNavOpen(true)}
            aria-label="Открыть меню"
          >
            <IconMenu />
          </button>
          <h1 className="page-title">{title}</h1>
          <NavLink to="/orders" className="cart-pill" aria-label="Корзина">
            <IconCart width={18} height={18} />
            <span>Корзина</span>
            {cartCount > 0 ? <span className="cart-count">{cartCount}</span> : null}
          </NavLink>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <Toasts />
    </div>
  )
}
