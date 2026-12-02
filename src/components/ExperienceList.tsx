import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Carrousel } from './Carrousel';
import {
  etapeParcours,
  realisations,
  realisationsPubliees,
  type EtapeParcours,
  type StationCv,
} from '../content';
import { Periode } from './Periode';
import { StructureLogo } from './StructureLogo';
import './ExperienceList.css';

/** Hauteur d'affichage des logos de structure (px). */
const LOGO_HAUTEUR = 40;

interface Diapo {
  image: string;
  titre: string;
  legende: string;
  to: string;
  lien: string;
  /** Largeur / hauteur de l'image. */
  ratio: number;
}

/** Met en gras l'intitulé qui précède le premier « : » s'il est court. */
function enGras(item: string) {
  const i = item.indexOf(':');
  if (i <= 0 || i >= 60) return item;
  return (
    <>
      <strong>{item.slice(0, i)}</strong>
      {item.slice(i)}
    </>
  );
}

/** Puces « fait » ; celles qui ont des visuels sont des boutons qui pilotent le panneau d'image. */
function Puces({
  etape,
  fixee,
  onSurvol,
  onBascule,
}: {
  etape: EtapeParcours;
  /** Puce maintenue par un clic. */
  fixee: number | null;
  onSurvol: (puce: number | null) => void;
  onBascule: (puce: number) => void;
}) {
  const items = etape.fait ?? etape.appris;
  const avecVisuels = new Set(etape.visuels?.map((v) => v.puce));
  return (
    <ul className="experience__appris">
      {items.map((item, i) =>
        etape.fait && avecVisuels.has(i) ? (
          <li key={item}>
            <button
              type="button"
              className="experience__puce"
              aria-pressed={fixee === i}
              onMouseEnter={() => onSurvol(i)}
              onMouseLeave={() => onSurvol(null)}
              onFocus={() => onSurvol(i)}
              onBlur={() => onSurvol(null)}
              onClick={() => onBascule(i)}
            >
              {enGras(item)}
            </button>
          </li>
        ) : (
          <li key={item}>{enGras(item)}</li>
        ),
      )}
    </ul>
  );
}

function Entree({ station }: { station: StationCv }) {
  const etape = station.parcoursId ? etapeParcours(station.parcoursId) : undefined;
  return etape ? <EntreeEtape station={station} etape={etape} /> : null;
}

function EntreeEtape({ station, etape }: { station: StationCv; etape: EtapeParcours }) {
  const titreId = `experience-${station.id}`;
  // Une réalisation par image : seules celles qui ont une capture entrent dans le diaporama.
  const diapos: Diapo[] = [
    ...realisations
      .filter((r) => r.structure === etape.structure && r.captures.length > 0)
      .map((r) => ({
        image: r.captures[0]?.src ?? '',
        titre: r.titre,
        legende: r.titre,
        to: `/realisations/${r.slug}`,
        lien: 'Voir la réalisation',
        ratio: 16 / 10,
      })),
  ];

  // Le cadre garde la hauteur du ratio le plus haut : pas de saut entre deux images.
  const ratioCadre = Math.min(...diapos.map((d) => d.ratio));

  const visuels = realisationsPubliees ? [] : (etape.visuels ?? []);
  const [survol, setSurvol] = useState<number | null>(null);
  const [fixee, setFixee] = useState<number | null>(null);
  const actif = survol ?? fixee;
  const affiches = actif === null ? visuels : visuels.filter((v) => v.puce === actif);
  const diaporamaVisible = realisationsPubliees ? diapos.length > 0 : visuels.length > 0;

  return (
    <li>
      <article
        className={`experience${diaporamaVisible ? ' experience--diaporama' : ''}`}
        aria-labelledby={titreId}
      >
        <div className="experience__corps">
          <div className="experience__entete">
            {etape.logo && (
              <span className="experience__pastille">
                <StructureLogo {...etape} alt={etape.structure} hauteur={LOGO_HAUTEUR} />
              </span>
            )}
            <div>
              <h3 id={titreId} className="experience__poste">
                {etape.role}
              </h3>
              {!etape.logo && <p className="experience__structure">{etape.structure}</p>}
            </div>
          </div>
          {station.periodes ? (
            <ul className="experience__periodes">
              {station.periodes.map((periode) => (
                <li key={periode}>
                  <Periode texte={periode} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="experience__meta">
              {etape.periode} · {etape.lieu}
            </p>
          )}
          <p className="experience__texte">{etape.texte}</p>
          <h4 className="experience__sous-titre">
            {etape.fait ? 'Ce que j’ai fait' : 'Ce que j’y ai appris'}
          </h4>
          <Puces
            etape={etape}
            fixee={fixee}
            onSurvol={setSurvol}
            onBascule={(puce) => setFixee((f) => (f === puce ? null : puce))}
          />
          {realisationsPubliees && realisations.some((r) => r.structure === etape.structure) && (
            <div className="experience__liens">
              <Link
                to={`/realisations?structure=${encodeURIComponent(etape.structure)}`}
                className="experience__carte"
              >
                Voir les réalisations
              </Link>
            </div>
          )}
        </div>
        {realisationsPubliees && diapos.length > 0 && (
          <aside
            className="experience__diaporama"
            aria-label={`Réalisations : ${etape.structure}`}
            style={{ '--ratio': ratioCadre } as CSSProperties}
          >
            <Carrousel
              titre={`Réalisations : ${etape.structure}`}
              images={diapos.map((d) => d.image)}
              alts={diapos.map((d) => d.titre)}
              imageClassName="experience__capture"
              fleches
              compact
              legende={(i) => (
                <p className="experience__legende">
                  <span>{diapos[i]?.legende}</span>
                  <Link to={diapos[i]?.to ?? '/'}>{diapos[i]?.lien}</Link>
                </p>
              )}
            />
          </aside>
        )}
        {visuels.length > 0 && (
          <aside
            className="experience__diaporama experience__visuels"
            aria-label={`Images : ${etape.structure}`}
          >
            <Carrousel
              titre={etape.structure}
              images={affiches.map((v) => v.src)}
              alts={affiches.map((v) => v.legende)}
              imageClassName="experience__capture"
              fleches
              compact
              commandesFixes
              legende={(i) => <p className="experience__legende">{affiches[i]?.legende}</p>}
            />
          </aside>
        )}
      </article>
    </li>
  );
}

/** Toutes les expériences, dans l'ordre de cv.json (de la plus récente à la plus ancienne). */
export function ExperienceList({ stations }: { stations: StationCv[] }) {
  return (
    <ol className="experiences">
      {stations.map((station) => (
        <Entree key={station.id} station={station} />
      ))}
    </ol>
  );
}
