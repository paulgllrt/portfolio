import { Link } from 'react-router-dom';
import { realisations, realisationsPubliees, savoirs, type Savoir } from '../content';
import { assetUrl } from './assetUrl';
import { PICTOS_COMPETENCES } from './pictosCompetences';
import './CompetencesGrid.css';

// Le contenu est statique : regroupement par bloc calculé une seule fois.
const BLOCS = savoirs.reduce<{ bloc: string; savoirs: Savoir[] }[]>((blocs, savoir) => {
  const existant = blocs.find((b) => b.bloc === savoir.bloc);
  if (existant) existant.savoirs.push(savoir);
  else blocs.push({ bloc: savoir.bloc, savoirs: [savoir] });
  return blocs;
}, []);

/** Nombre de réalisations qui utilisent la techno d'un savoir (0 : pas de lien). */
const nombreRealisations = (savoir: Savoir) =>
  realisationsPubliees && savoir.techno
    ? realisations.filter((r) => r.technos.includes(savoir.techno ?? '')).length
    : 0;

function Logo({ savoir }: { savoir: Savoir }) {
  return (
    <span className="outil__carte">
      {savoir.logo ? (
        <img
          className="outil__logo"
          src={assetUrl(savoir.logo)}
          alt=""
          width={112}
          height={48}
          loading="lazy"
        />
      ) : PICTOS_COMPETENCES[savoir.id] ? (
        <svg
          className="outil__picto"
          viewBox="0 0 24 24"
          width={24}
          height={24}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          {PICTOS_COMPETENCES[savoir.id]}
        </svg>
      ) : null}
    </span>
  );
}

function Outil({ savoir }: { savoir: Savoir }) {
  const total = nombreRealisations(savoir);
  const contenu = (
    <>
      <Logo savoir={savoir} />
      <span className="outil__nom">{savoir.nom}</span>
    </>
  );
  if (total === 0) return <li className="outil">{contenu}</li>;
  return (
    <li className="outil outil--lien">
      <Link
        to={`/realisations?techno=${encodeURIComponent(savoir.techno ?? '')}`}
        className="outil__lien"
      >
        {contenu}
        <span className="outil__compte">
          {total}
          <span className="visually-hidden">
            {' '}
            {total > 1 ? 'réalisations' : 'réalisation'} avec {savoir.nom}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function CompetencesGrid() {
  return (
    <div className="competences">
      {BLOCS.map(({ bloc, savoirs: liste }, index) => (
        <section key={bloc} aria-labelledby={`competences-bloc-${index}`}>
          <h3 id={`competences-bloc-${index}`} className="competences__bloc">
            {bloc}
          </h3>
          <ul className="competences__grille">
            {liste.map((savoir) => (
              <Outil key={savoir.id} savoir={savoir} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
