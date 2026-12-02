import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Realisation } from '../content';
import { assetUrl } from './assetUrl';
import { PresentationBadge } from './PresentationBadge';
import './FeaturedRealisation.css';

export function FeaturedRealisation({ realisation }: { realisation: Realisation }) {
  const [current, setCurrent] = useState(0);
  const { captures, fiche } = realisation;
  const capture = captures[current] ?? captures[0];
  const meta = [
    { terme: 'Données', valeur: fiche?.donnees },
    { terme: 'Outils', valeur: realisation.technos.join(' · ') },
    { terme: 'Avec', valeur: fiche?.avec },
    { terme: 'En production', valeur: fiche?.enProduction },
  ].filter((item) => item.valeur);

  return (
    <section className="featured" aria-labelledby="featured-titre">
      <div className="featured__visuel">
        {capture && (
          <figure className="featured__figure">
            <img src={assetUrl(capture.src)} alt="" loading="lazy" width={1600} height={1000} />
            <figcaption className="featured__legende">{capture.legende}</figcaption>
          </figure>
        )}
        {captures.length > 1 && (
          <ul className="featured__miniatures" aria-label="Captures">
            {captures.map((c, index) => (
              <li key={c.src}>
                <button
                  type="button"
                  aria-pressed={index === current}
                  aria-label={`Afficher la capture ${index + 1} : ${c.legende}`}
                  onClick={() => setCurrent(index)}
                >
                  <img src={assetUrl(c.src)} alt="" loading="lazy" width={160} height={100} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="featured__texte">
        <p className="featured__surtitre">
          À la une · {realisation.annee} · {realisation.structure}
        </p>
        <h2 id="featured-titre" className="featured__titre">
          {realisation.titre}
        </h2>
        <p className="featured__resume">{realisation.resume}</p>
        {realisation.presenteeA && (
          <PresentationBadge evenement={realisation.presenteeA.evenement} />
        )}
        <dl className="featured__meta">
          {meta.map((item) => (
            <div key={item.terme}>
              <dt>{item.terme}</dt>
              <dd>{item.valeur}</dd>
            </div>
          ))}
        </dl>
        <Link to={`/realisations/${realisation.slug}`} className="featured__cta">
          Lire l’étude de cas →
        </Link>
      </div>
    </section>
  );
}
