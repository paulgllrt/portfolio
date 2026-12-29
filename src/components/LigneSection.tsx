import { forwardRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { projetsPublies, realisationsPubliees, type LigneCv } from '../content';
import { CompetencesGrid } from './CompetencesGrid';
import { DetailEtapes } from './DetailEtapes';
import { ExperienceList } from './ExperienceList';
import { Periode } from './Periode';
import { StructureLogo } from './StructureLogo';
import { sectionLigneId, titreLigneId } from './ligneIds';
import './LigneSection.css';

interface LigneSectionProps {
  ligne: LigneCv;
  onFermer: () => void;
}

/** Pages de la rubrique visibles sans les fiches projets. */
const HORS_FICHES = ['/realisations/osm', '/realisations/code'];

/** Liens vers des pages masquées (rubrique ou fiches projets) retirés. */
const liens = <T extends { chemin: string }>(l: T[] | undefined): T[] =>
  (l ?? []).filter((x) => {
    if (!x.chemin.startsWith('/realisations')) return true;
    if (HORS_FICHES.some((p) => x.chemin.startsWith(p))) return realisationsPubliees;
    return projetsPublies;
  });

/** Liste classique : une ligne par élément (intitulé, précision, période). */
function Liste({ ligne }: { ligne: LigneCv }) {
  const sansPeriode = ligne.stations.every((s) => !s.periodes && !s.periode);
  return (
    <ul
      className={`ligne-liste${ligne.stations.some((s) => s.logo) ? ' a-logos' : ''}${sansPeriode ? ' sans-periode' : ''}`}
    >
      {ligne.stations.map((station) => (
        <li key={station.id} className="ligne-liste__item">
          {ligne.stations.some((s) => s.logo) && (
            <span className="ligne-liste__logo">
              <StructureLogo
                {...station}
                alt={station.logoAlt ?? station.titre}
                hauteur={72}
                cadre
              />
            </span>
          )}
          <span className="ligne-liste__titre">{station.titre}</span>
          {station.sousTitre && <span className="ligne-liste__detail">{station.sousTitre}</span>}
          {station.periodes ? (
            <span className="ligne-liste__periode">
              {station.periodes.map((periode) => (
                <Periode key={periode} texte={periode} />
              ))}
            </span>
          ) : (
            station.periode && <span className="ligne-liste__periode">{station.periode}</span>
          )}
          {liens(station.liens).length > 0 && (
            <span className="ligne-liste__liens">
              {liens(station.liens).map((lien) => (
                <Link key={lien.chemin} to={lien.chemin}>
                  {lien.texte}
                </Link>
              ))}
            </span>
          )}
          {station.parcoursId && <DetailEtapes station={station} />}
        </li>
      ))}
    </ul>
  );
}

/** Section ouverte sous le plan pour la ligne choisie. */
export const LigneSection = forwardRef<HTMLHeadingElement, LigneSectionProps>(function LigneSection(
  { ligne, onFermer },
  titreRef,
) {
  return (
    <section
      id={sectionLigneId(ligne.id)}
      className="ligne-section"
      style={{ '--ligne': `var(${ligne.couleur})` } as CSSProperties}
      aria-labelledby={titreLigneId(ligne.id)}
    >
      <header className="ligne-section__entete">
        <h2
          id={titreLigneId(ligne.id)}
          ref={titreRef}
          tabIndex={-1}
          className="ligne-section__titre"
        >
          {ligne.nom}
        </h2>
        <button type="button" className="ligne-section__fermer" onClick={onFermer}>
          Fermer
        </button>
      </header>

      {ligne.id === 'experience' && <ExperienceList stations={ligne.stations} />}
      {ligne.id === 'competences' && <CompetencesGrid />}
      {ligne.id !== 'experience' && ligne.id !== 'competences' && <Liste ligne={ligne} />}
    </section>
  );
});
