import { ChevronRight, CircleCheck, Landmark, Globe2, ClipboardList, Presentation } from 'lucide-react'
import { account, home } from '../content/copy'

interface Props {
  catalogCount: number
  inProgress: boolean
  onBuild: () => void
  onExploreTemplates: () => void
}

export function Home({ catalogCount, inProgress, onBuild, onExploreTemplates }: Props) {
  const c = home.cards
  return (
    <div className="home">
      <h1 tabIndex={-1}>{home.title(account.user)}</h1>
      <p className="home__subtitle">{home.subtitle}</p>

      {catalogCount > 0 && (
        <div className="home__banner">
          <div className="home__banner-inner">
            <CircleCheck size={18} className="home__banner-icon" />
            <span>{home.imported}</span>
            <ChevronRight size={20} className="home__banner-chevron" />
          </div>
        </div>
      )}

      <div className="home__grid">
        <article className="home-card">
          <h2>{c.storefront.title}</h2>
          <p>{c.storefront.body}</p>
          <div className="home-card__actions">
            <button type="button" className="btn btn--dark" onClick={onBuild}>
              {inProgress ? c.storefront.resume : c.storefront.primary}
            </button>
            <button type="button" className="text-button" onClick={onExploreTemplates}>
              {c.storefront.secondary}
            </button>
          </div>
          <Presentation className="home-card__art" size={88} strokeWidth={1.2} aria-hidden="true" />
        </article>
        <article className="home-card">
          <h2>{c.partners.title}</h2>
          <p>{c.partners.body}</p>
          <div className="home-card__actions">
            <button type="button" className="btn">
              {c.partners.action}
            </button>
          </div>
          <ClipboardList className="home-card__art" size={88} strokeWidth={1.2} aria-hidden="true" />
        </article>
        <article className="home-card">
          <h2>{c.domain.title}</h2>
          <p>{c.domain.body}</p>
          <Globe2 className="home-card__art" size={88} strokeWidth={1.2} aria-hidden="true" />
        </article>
        <article className="home-card">
          <h2>{c.paid.title}</h2>
          <p>{c.paid.body}</p>
          <Landmark className="home-card__art" size={88} strokeWidth={1.2} aria-hidden="true" />
        </article>
      </div>
    </div>
  )
}
