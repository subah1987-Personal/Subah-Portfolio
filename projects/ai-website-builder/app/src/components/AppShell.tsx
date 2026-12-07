import type { ReactNode } from 'react'
import {
  BarChart3,
  Bell,
  ChevronsUpDown,
  CircleHelp,
  DollarSign,
  FlaskConical,
  Globe,
  Home,
  Image,
  LayoutGrid,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Users,
  Workflow,
  ChevronRight,
} from 'lucide-react'
import { account, nav } from '../content/copy'

const icons: Record<string, ReactNode> = {
  Home: <Home size={16} />,
  Patients: <Users size={16} />,
  Orders: <ShoppingCart size={16} />,
  Catalog: <Package size={16} />,
  Finances: <DollarSign size={16} />,
  Analytics: <BarChart3 size={16} />,
  Sites: <Globe size={16} />,
  Flows: <Workflow size={16} />,
  Assets: <Image size={16} />,
  Themes: <Tag size={16} />,
  Experiments: <FlaskConical size={16} />,
  'Browse products': <Store size={16} />,
  Apps: <LayoutGrid size={16} />,
}

interface Props {
  active: string
  onNavigate: (item: string) => void
  children: ReactNode
}

/** The surrounding product: sidebar, search and account switcher. */
export function AppShell({ active, onNavigate, children }: Props) {
  const item = (label: string) => (
    <li key={label}>
      <button
        type="button"
        className={`shell-nav__item${active === label ? ' is-active' : ''}`}
        aria-current={active === label ? 'page' : undefined}
        onClick={() => onNavigate(label)}
      >
        {icons[label]}
        {label}
      </button>
    </li>
  )
  return (
    <div className="shell">
      <header className="shell__top">
        <label className="shell__search">
          <Search size={15} aria-hidden="true" />
          <input placeholder="Search" aria-label="Search" />
          <kbd>⌘K</kbd>
        </label>
        <div className="shell__actions">
          <button type="button" className="icon-button" aria-label="Help">
            <CircleHelp size={18} />
          </button>
          <button type="button" className="icon-button has-dot" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <button type="button" className="icon-button icon-button--ai" aria-label="Ask AI">
            <Sparkles size={16} />
          </button>
          <button type="button" className="account">
            <span className="account__avatar">A</span>
            <span className="account__name">{account.company}</span>
            <ChevronsUpDown size={14} />
          </button>
        </div>
      </header>
      <nav className="shell__nav" aria-label="Main">
        <ul>{nav.main.map(item)}</ul>
        <p className="shell-nav__heading">
          Studio <ChevronRight size={12} />
        </p>
        <ul>{nav.studio.map(item)}</ul>
        <p className="shell-nav__heading">
          Marketplace <ChevronRight size={12} />
        </p>
        <ul>{nav.marketplace.map(item)}</ul>
        <button type="button" className="shell-nav__item shell-nav__settings">
          <Settings size={16} />
          Settings
        </button>
      </nav>
      <main className="shell__main">{children}</main>
    </div>
  )
}
