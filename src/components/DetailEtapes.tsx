import { etapeParcours, type EtapeParcours, type StationCv } from '../content';
import { Carrousel } from './Carrousel';
import './DetailEtapes.css';

function IconeExterne() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M5 2H2v8h8V7M7 1h4v4M11 1 5.5 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}

function LienExterne({ libelle, url }: { libelle: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {libelle}
      <IconeExterne />
      <span className="visually-hidden"> (nouvel onglet)</span>
    </a>
  );
}

function Etape({ etape, titre }: { etape: EtapeParcours; titre?: string }) {
  const projets = etape.projets ?? [];
  return (
    <div className="detail-etapes__etape">
      <div className="detail-etapes__corps">
        {titre && <h3 className="detail-etapes__etape-titre">{titre}</h3>}
        <p className="detail-etapes__texte">{etape.texte}</p>
        <h4 className="detail-etapes__sous-titre">Ce que j’y ai appris</h4>
        <ul className="detail-etapes__appris">
          {etape.appris.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {projets.length > 0 && (
          <>
            <h4 className="detail-etapes__sous-titre">Projets</h4>
            <ul className="detail-etapes__projets">
              {projets.map((projet) => (
                <li key={projet.url}>
                  <LienExterne {...projet} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

/** Détail d'une station liée à parcours.json : texte, apprentissages et liens externes. */
export function DetailEtapes({ station }: { station: StationCv }) {
  const ids = [station.parcoursId, ...(station.parcoursIdsSupplementaires ?? [])].filter(
    (id): id is string => Boolean(id),
  );
  const etapes = ids.flatMap((id, i) => {
    const etape = etapeParcours(id);
    return etape ? [{ etape, titre: ids.length > 1 ? station.detailTitres?.[i] : undefined }] : [];
  });
  if (etapes.length === 0) return null;
  const liens = station.liensExternes ?? [];
  const cartes = etapes.flatMap(({ etape }) => etape.cartes ?? []);

  return (
    <div className={`detail-etapes${cartes.length > 0 ? ' detail-etapes--cartes' : ''}`}>
      <div className="detail-etapes__colonne">
        {etapes.map(({ etape, titre }) => (
          <Etape
            key={etape.id}
            etape={etape}
            titre={titre ?? (ids.length > 1 ? etape.libelleCourt : undefined)}
          />
        ))}
        {liens.length > 0 && (
          <ul className="detail-etapes__liens" aria-label={`Liens : ${station.titre}`}>
            {liens.map((lien) => (
              <li key={lien.url}>
                <LienExterne {...lien} />
              </li>
            ))}
          </ul>
        )}
      </div>
      {cartes.length > 0 && (
        <aside className="detail-etapes__cartes" aria-label={`Cartes : ${station.titre}`}>
          <Carrousel
            titre={`Cartes : ${station.titre}`}
            images={cartes.map((c) => c.src)}
            alts={cartes.map((c) => c.legende)}
            imageClassName="detail-etapes__image"
            fleches
            compact
            legende={(i) => <p className="detail-etapes__legende">{cartes[i]?.legende}</p>}
          />
        </aside>
      )}
    </div>
  );
}
