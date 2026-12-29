import { Link } from 'react-router-dom';
import { texteBrut } from '../components/documentMeta';
import { PageTitle } from '../components/PageTitle';
import { RichText } from '../components/RichText';
import { SousNavRealisations } from '../components/SousNavRealisations';
import { depots, projetsPublies, realisations, site } from '../content';
import './Code.css';

/** Dépôts de code publics, avec un renvoi vers la fiche du projet quand elle existe. */
export function Code() {
  return (
    <>
      <PageTitle rubrique="realisations" title="Code" description={texteBrut(site.intros.code)}>
        <SousNavRealisations />
        <div className="code__intro">
          <RichText text={site.intros.code} />
        </div>
      </PageTitle>

      <ul className="code-depots">
        {depots.map((d) => {
          const fiche = projetsPublies ? realisations.find((r) => r.slug === d.fiche) : undefined;
          return (
            <li key={d.nom} className="code-depot">
              <p className="code-depot__meta">
                {d.annee} · {d.langage} · licence {d.licence}
              </p>
              <h2 className="code-depot__nom">
                <a href={d.url} rel="noopener noreferrer">
                  {d.nom}
                  <span className="visually-hidden"> (dépôt GitHub)</span>
                </a>
              </h2>
              <p className="code-depot__description">{d.description}</p>
              {d.presentation && (
                <p className="code-depot__fiche">
                  <a href={d.presentation.url} rel="noopener noreferrer">
                    {d.presentation.libelle}
                  </a>
                </p>
              )}
              {fiche && (
                <p className="code-depot__fiche">
                  Le projet : <Link to={`/realisations/${fiche.slug}`}>{fiche.titre}</Link>
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {site.liens.github && (
        <p className="code__github">
          <a href={site.liens.github} rel="noopener me">
            Tous mes dépôts sur GitHub
          </a>
        </p>
      )}
    </>
  );
}
