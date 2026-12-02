import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { site } from '../content';
import { definirMeta } from './documentMeta';
import { getRubrique, type RubriqueId } from './rubriques';
import './PageTitle.css';

interface CommonProps {
  /** `accueil` : marges resserrées de la page d'accueil. */
  variant?: 'accueil';
  className?: string;
  /** Titre de l'onglet ; par défaut le titre affiché. */
  documentTitle?: string;
  /** Meta description de la page ; par défaut le titre du site. */
  description?: string;
  /** Texte courant placé entre le titre et le filet de ligne. */
  chapeau?: ReactNode;
  children?: ReactNode;
}

type PageTitleProps = CommonProps &
  (
    | { rubrique: RubriqueId; /** Par défaut : libellé de la rubrique. */ title?: string }
    | { rubrique?: undefined; title: string }
  );

export function PageTitle({
  rubrique,
  title,
  variant,
  className,
  documentTitle,
  description,
  chapeau,
  children,
}: PageTitleProps) {
  const info = rubrique ? getRubrique(rubrique) : undefined;
  const heading = title ?? info?.label ?? '';
  const couleur = info?.couleur ?? '--line';

  const onglet = documentTitle ?? heading;

  const resume = description ?? `${site.nom} · ${site.titre}`;

  useEffect(() => {
    definirMeta(`${onglet} · ${site.nom}`, resume);
  }, [onglet, resume]);

  return (
    <header
      className={['page-title', variant && `page-title--${variant}`, className]
        .filter(Boolean)
        .join(' ')}
      style={{ '--rubrique': `var(${couleur})` } as CSSProperties}
    >
      <h1 className="page-title__heading">{heading}</h1>
      {chapeau}
      <div className="page-title__line" aria-hidden="true" />
      {children}
    </header>
  );
}
