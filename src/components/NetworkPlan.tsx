import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react';
import { flushSync } from 'react-dom';
import type { LigneCv } from '../content';
import { Periode } from './Periode';
import { boutonLigneId, sectionLigneId } from './ligneIds';
import { calculerPlan, type Hauteurs, type PlanMode } from './networkLayout';
import './NetworkPlan.css';

/** Largeur de mise en page à l'impression (réduite ensuite par `zoom` pour tenir en A4). */
const LARGEUR_IMPRESSION = 1000;
const REQUETE_MOBILE = '(max-width: 759px)';

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

function memesHauteurs(a: Hauteurs, b: Hauteurs): boolean {
  const cles = Object.keys(b);
  return cles.length === Object.keys(a).length && cles.every((k) => a[k] === b[k]);
}

const position = (p: { left: number; top: number; width: number }): CSSProperties => ({
  left: p.left,
  top: p.top,
  width: p.width,
});

const couleur = (token: string) => ({ '--ligne': `var(${token})` }) as CSSProperties;

interface NetworkPlanProps {
  lignes: LigneCv[];
  /** Ligne dont la section est ouverte sous le plan. */
  ouverte: string | null;
  onBasculer: (ligneId: string) => void;
}

/** CV dessiné comme un plan de réseau : SVG calculé + textes HTML positionnés. */
export function NetworkPlan({ lignes, ouverte, onBasculer }: NetworkPlanProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<ResizeObserver | null>(null);
  const observesRef = useRef(new WeakSet<Element>());
  const [largeurEcran, setLargeurEcran] = useState(0);
  const [hauteurs, setHauteurs] = useState<Hauteurs>({});
  const [impression, setImpression] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const mobile = useMediaQuery(REQUETE_MOBILE);

  const mode: PlanMode = mobile && !impression ? 'vertical' : 'reseau';
  const largeur = impression ? LARGEUR_IMPRESSION : largeurEcran;
  const plan = largeur > 0 ? calculerPlan(mode, lignes, largeur, hauteurs) : null;
  const pret = plan !== null && Object.keys(hauteurs).length > 0;

  const mesurer = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const suivantes: Hauteurs = {};
    container.querySelectorAll<HTMLElement>('[data-mesure]').forEach((el) => {
      suivantes[el.dataset.mesure ?? ''] = el.offsetHeight;
    });
    setLargeurEcran(container.clientWidth);
    setHauteurs((prev) => (memesHauteurs(prev, suivantes) ? prev : suivantes));
  }, []);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(mesurer);
    observer.observe(container);
    observerRef.current = observer;
    return () => {
      observer.disconnect();
      observerRef.current = null;
      observesRef.current = new WeakSet();
    };
  }, [mesurer]);

  // Les blocs de texte apparaissent après la première mesure : on les observe dès qu'ils existent.
  useLayoutEffect(() => {
    const observer = observerRef.current;
    const container = containerRef.current;
    if (!observer || !container) return;
    container.querySelectorAll('[data-mesure]').forEach((el) => {
      if (observesRef.current.has(el)) return;
      observesRef.current.add(el);
      observer.observe(el);
    });
  });

  useEffect(() => {
    // Mise en page d'impression appliquée et mesurée de façon synchrone avant le rendu PDF.
    const avant = () => {
      flushSync(() => setImpression(true));
      flushSync(mesurer);
    };
    const apres = () => setImpression(false);
    window.addEventListener('beforeprint', avant);
    window.addEventListener('afterprint', apres);
    return () => {
      window.removeEventListener('beforeprint', avant);
      window.removeEventListener('afterprint', apres);
    };
  }, [mesurer]);

  const survol = (ligneId: string | null) => () => setActive(ligneId);
  const attenuee = (ligneId: string) => active !== null && active !== ligneId;
  // La ligne active est dessinée en dernier : elle passe au premier plan.
  const ordre = plan
    ? [...plan.lignes].sort((a, b) => Number(a.id === active) - Number(b.id === active))
    : [];

  return (
    <div
      ref={containerRef}
      className={`network-plan network-plan--${mode}${pret ? '' : ' is-pending'}${impression ? ' is-impression' : ''}`}
      style={{ height: plan?.height, width: impression ? LARGEUR_IMPRESSION : undefined }}
    >
      {plan && (
        <>
          <svg
            className="network-plan__svg"
            width={plan.width}
            height={plan.height}
            viewBox={`0 0 ${plan.width} ${plan.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <path className="np-tronc" d={plan.tronc} />
            {ordre.map((ligne) => (
              <g
                key={ligne.id}
                className="np-trace"
                style={couleur(ligne.couleur)}
                data-attenuee={attenuee(ligne.id)}
              >
                <path className="np-trace__ligne" d={ligne.d} />
                {plan.stations
                  .filter((s) => s.ligneId === ligne.id)
                  .map((s) => (
                    <circle key={s.id} className="np-trace__station" cx={s.x} cy={s.y} r={9} />
                  ))}
                <circle
                  className="np-trace__correspondance"
                  cx={ligne.correspondance.x}
                  cy={ligne.correspondance.y}
                  r={13}
                />
              </g>
            ))}
          </svg>

          {lignes.map((ligne) => {
            const placee = plan.lignes.find((l) => l.id === ligne.id);
            if (!placee) return null;
            return (
              <div
                key={ligne.id}
                className="np-ligne"
                style={couleur(ligne.couleur)}
                data-attenuee={attenuee(ligne.id)}
                onMouseEnter={survol(ligne.id)}
                onMouseLeave={survol(null)}
                onFocus={survol(ligne.id)}
                onBlur={survol(null)}
              >
                <div
                  className="np-ligne__nom"
                  style={position(placee.nom)}
                  data-mesure={`ligne:${ligne.id}`}
                >
                  <button
                    id={boutonLigneId(ligne.id)}
                    type="button"
                    className="np-ligne__bouton"
                    aria-expanded={ouverte === ligne.id}
                    aria-controls={sectionLigneId(ligne.id)}
                    onClick={() => onBasculer(ligne.id)}
                  >
                    <span className="np-ligne__libelle">{ligne.nom}</span>
                    <span className="np-ligne__action">
                      {ouverte === ligne.id ? 'Fermer' : 'Voir le détail'}
                    </span>
                  </button>
                </div>
                <ol className="np-ligne__stations" aria-label={`Étapes : ${ligne.nom}`}>
                  {ligne.stations.map((station) => {
                    const placeeStation = plan.stations.find((s) => s.id === station.id);
                    if (!placeeStation) return null;
                    const repli = [station.periode, station.lieu].filter(Boolean).join(' · ');
                    return (
                      <li
                        key={station.id}
                        className="np-station"
                        style={position(placeeStation.texte)}
                        data-mesure={`station:${station.id}`}
                      >
                        <p className="np-station__titre">{station.titre}</p>
                        {station.sousTitre && (
                          <p className="np-station__sous-titre">{station.sousTitre}</p>
                        )}
                        {station.periodes ? (
                          <p className="np-station__periodes">
                            {station.periodes.map((periode) => (
                              <Periode key={periode} texte={periode} />
                            ))}
                          </p>
                        ) : (
                          repli && <p className="np-station__meta">{repli}</p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
