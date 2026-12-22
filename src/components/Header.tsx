import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { site } from '../content';
import { RUBRIQUES } from './rubriques';
import './Header.css';

const NAV_ID = 'navigation-principale';

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  /** Une sous-rubrique est active si son chemin, et sa requête s'il en a une, correspondent. */
  const estActive = (path: string) => {
    const [chemin, requete] = path.split('?');
    return pathname === chemin && (!requete || new URLSearchParams(search).toString() === requete);
  };
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = () => setOpen(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      buttonRef.current?.focus();
    }
  };

  return (
    <header className={`site-header${open ? ' is-open' : ''}`} onKeyDown={handleKeyDown}>
      <div className="site-header__inner container">
        <Link to="/" className="site-header__brand" onClick={close}>
          <span className="site-header__name">{site.nom}</span>
          <span className="site-header__signature">
            {site.signature}
            <span className="site-header__statut">
              <span className="site-header__sep"> · </span>
              <span className="site-header__point" aria-hidden="true" />
              {site.statutCourt}
            </span>
          </span>
        </Link>

        <button
          ref={buttonRef}
          type="button"
          className="site-header__toggle"
          aria-expanded={open}
          aria-controls={NAV_ID}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="visually-hidden">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            {open ? (
              <path d="M4 4 L18 18 M18 4 L4 18" stroke="currentColor" strokeWidth="2" />
            ) : (
              <path d="M2 5 H20 M2 11 H20 M2 17 H20" stroke="currentColor" strokeWidth="2" />
            )}
          </svg>
        </button>

        <nav id={NAV_ID} className="site-nav" aria-label="Navigation principale">
          <ul className="site-nav__list">
            {RUBRIQUES.map((rubrique) => (
              <li
                key={rubrique.id}
                className={['site-nav__item', rubrique.sousRubriques && 'site-nav__item--branche']
                  .filter(Boolean)
                  .join(' ')}
                style={
                  {
                    '--rubrique': `var(${rubrique.couleur})`,
                  } as CSSProperties
                }
              >
                <NavLink
                  to={rubrique.path}
                  end={rubrique.path === '/'}
                  className="site-nav__link"
                  onClick={close}
                >
                  <span
                    className={`site-nav__pastille${rubrique.pastille ? '' : ' is-empty'}`}
                    aria-hidden="true"
                  />
                  {rubrique.label}
                </NavLink>
                {rubrique.sousRubriques && (
                  <ul
                    className={`site-nav__branche${
                      rubrique.sousRubriques.some((sous) => sous.couleur)
                        ? ' site-nav__branche--lignes'
                        : ''
                    }`}
                    aria-label={rubrique.label}
                  >
                    {rubrique.sousRubriques.map((sous) => (
                      <li key={sous.path}>
                        <Link
                          to={sous.path}
                          className="site-nav__sous-lien"
                          aria-current={estActive(sous.path) ? 'page' : undefined}
                          style={
                            sous.couleur
                              ? ({ '--station-c': `var(${sous.couleur})` } as CSSProperties)
                              : undefined
                          }
                          onClick={close}
                        >
                          <span className="site-nav__station" aria-hidden="true" />
                          {sous.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
