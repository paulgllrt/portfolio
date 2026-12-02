import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import { texteBrut } from '../components/documentMeta';
import { Gallery } from '../components/Gallery';
import { PageTitle } from '../components/PageTitle';
import { RichText } from '../components/RichText';
import { realisations, type SectionsRealisation } from '../content';
import './Realisation.css';

const ProjetMap = lazy(() =>
  import('../components/ProjetMap').then((module) => ({ default: module.ProjetMap })),
);

const SECTIONS: { cle: keyof SectionsRealisation; titre: string }[] = [
  { cle: 'contexte', titre: 'Contexte' },
  { cle: 'donnees', titre: 'Données' },
  { cle: 'methode', titre: 'Méthode' },
  { cle: 'resultat', titre: 'Résultat' },
];

export function Realisation() {
  const { slug } = useParams<{ slug: string }>();
  const index = realisations.findIndex((r) => r.slug === slug);
  const realisation = realisations[index];

  if (!realisation) {
    return (
      <>
        <PageTitle rubrique="realisations" title="Réalisation introuvable" />
        <p>
          <Link to="/realisations" className="cible-etendue">
            ← Toutes les réalisations
          </Link>
        </p>
      </>
    );
  }

  const precedente = realisations[index - 1];
  const suivante = realisations[index + 1];
  const { presenteeA } = realisation;
  const aCarte = realisation.lng !== undefined && realisation.lat !== undefined;
  const aAside = aCarte || presenteeA !== undefined;

  return (
    <article className="realisation">
      <p className="realisation__retour">
        <Link to="/realisations" className="cible-etendue">
          ← Toutes les réalisations
        </Link>
      </p>

      <PageTitle
        rubrique="realisations"
        title={realisation.titre}
        description={texteBrut(realisation.resume)}
      >
        <p className="realisation__meta">
          <span>{realisation.annee}</span>
          <span>{realisation.structure}</span>
          <span>{realisation.technos.join(' · ')}</span>
        </p>
      </PageTitle>

      <p className="realisation__resume">{realisation.resume}</p>

      {realisation.confidentiel && (
        <p className="realisation__confidentiel">Projet confidentiel : détails limités</p>
      )}

      {realisation.captures.length > 0 && (
        <section className="realisation__bloc" aria-label="Captures">
          <Gallery captures={realisation.captures} />
        </section>
      )}

      <div className={`realisation__corps${aAside ? ' a-aside' : ''}`}>
        <div className="realisation__sections">
          {SECTIONS.map(({ cle, titre }) => (
            <section key={cle} className="realisation__section" aria-labelledby={`section-${cle}`}>
              <h2 id={`section-${cle}`} className="realisation__section-titre">
                {titre}
              </h2>
              <div className="realisation__section-texte">
                <RichText text={realisation.sections[cle]} />
              </div>
            </section>
          ))}
        </div>

        {aAside && (
          <aside className="realisation__aside">
            {presenteeA && (
              <section className="realisation__presentation" aria-labelledby="presentee-a">
                <h2 id="presentee-a" className="realisation__section-titre">
                  Présentée à
                </h2>
                <p className="realisation__evenement">{presenteeA.evenement}</p>
                <p className="realisation__date">{presenteeA.date}</p>
                {(presenteeA.video || presenteeA.slides) && (
                  <ul className="realisation__liens">
                    {presenteeA.video && (
                      <li>
                        <a href={presenteeA.video} rel="noopener">
                          Voir la vidéo
                        </a>
                      </li>
                    )}
                    {presenteeA.slides && (
                      <li>
                        <a href={presenteeA.slides} rel="noopener">
                          Voir les slides
                        </a>
                      </li>
                    )}
                  </ul>
                )}
              </section>
            )}
            {aCarte && (
              <Suspense fallback={<div className="realisation__carte-attente" />}>
                <ProjetMap
                  lng={realisation.lng ?? 0}
                  lat={realisation.lat ?? 0}
                  lieu={realisation.structure}
                />
              </Suspense>
            )}
          </aside>
        )}
      </div>

      <nav className="realisation__pagination" aria-label="Autres réalisations">
        {precedente ? (
          <Link to={`/realisations/${precedente.slug}`} rel="prev">
            <span className="realisation__pagination-sens">← Précédente</span>
            <span>{precedente.titre}</span>
          </Link>
        ) : (
          <span />
        )}
        {suivante && (
          <Link to={`/realisations/${suivante.slug}`} rel="next" className="is-suivante">
            <span className="realisation__pagination-sens">Suivante →</span>
            <span>{suivante.titre}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
