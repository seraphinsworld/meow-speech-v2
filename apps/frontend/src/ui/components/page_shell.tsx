import type { ReactNode } from 'react'
import { Link } from 'react-router'
import './page_shell.css'

type Props = {
  title: string
  eyebrow?: string
  description?: string
  children: ReactNode
  header?: ReactNode
  className?: string
  hideBack?: boolean
}

/** Scrollable companion to the full-screen map and exercises, including iOS insets. */
export function PageShell({
  title,
  eyebrow,
  description,
  children,
  header,
  className = '',
  hideBack = false,
}: Props) {
  return (
    <main className={`app-page ${className}`}>
      {header ??
        (hideBack ? (
          <header className="page-header page-header--minimal" aria-hidden="true" />
        ) : (
          <header className="page-header page-header--minimal">
            <Link className="page-back" to="/" aria-label="Retour au parcours">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12H4m7-7-7 7 7 7" />
              </svg>
            </Link>
          </header>
        ))}
      <div className="page-content">
        <header className="page-heading">
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {children}
      </div>
    </main>
  )
}

export function SessionState({ error = false }: { error?: boolean }) {
  return (
    <PageShell
      title={error ? 'Un petit contretemps' : 'Ta session se prépare'}
      eyebrow="TON PARCOURS"
    >
      <p className="page-notice" role={error ? 'alert' : 'status'}>
        {error
          ? 'Impossible de charger la session. Reviens au parcours pour réessayer.'
          : 'Chargement de la session…'}
      </p>
    </PageShell>
  )
}
