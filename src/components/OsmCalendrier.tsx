import type { CSSProperties } from 'react';
import './OsmCalendrier.css';

/** Seuils (en modifications) des niveaux 1 à 4 ; 0 = aucun changeset ce jour-là. */
const SEUILS = [1, 25, 75, 200] as const;
const JOUR_MS = 86_400_000;
/** Une année avec moins de jours actifs est résumée sous le calendrier au lieu d'être dessinée. */
const MIN_JOURS_ANNEE = 3;

const dateLongue = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const moisCourt = new Intl.DateTimeFormat('fr-FR', { month: 'short', timeZone: 'UTC' });

function niveau(modifications: number): number {
  return SEUILS.filter((seuil) => modifications >= seuil).length;
}

function libelleModifications(n: number): string {
  if (n === 0) return 'aucune modification';
  return `${n.toLocaleString('fr-FR')} modification${n > 1 ? 's' : ''}`;
}

export interface JourOsm {
  modifications: number;
  /** Compte qui a le plus contribué ce jour-là : libellé et variable CSS de sa couleur. */
  compte: string;
  couleur: string;
}

interface OsmCalendrierProps {
  /** « AAAA-MM-JJ » → contribution du jour, déjà filtrée sur le ou les comptes affichés. */
  jours: Record<string, JourOsm>;
  /** Couleur de la légende « moins … plus » : celle du compte affiché, sinon neutre. */
  couleur: string | null;
  /** Comptes affichés : leur couleur, rappelée dans la légende. */
  comptes?: { libelle: string; couleur: string }[];
}

/** Une ligne par année (la plus récente en haut), une case par jour, semaines du lundi au dimanche. */
export function OsmCalendrier({ jours, couleur, comptes = [] }: OsmCalendrierProps) {
  const dates = Object.keys(jours).sort();
  const premiere = dates[0];
  const derniere = dates[dates.length - 1];
  if (!premiere || !derniere) {
    return <p className="osm-cal__vide">Aucune contribution.</p>;
  }

  const joursActifs = (a: number) => dates.filter((d) => d.startsWith(String(a))).length;
  const toutes: number[] = [];
  for (let a = Number(derniere.slice(0, 4)); a >= Number(premiere.slice(0, 4)); a -= 1) {
    toutes.push(a);
  }
  // Les années presque vides sont résumées en une ligne, sauf si aucune autre n'est dessinée.
  const pleines = toutes.filter((a) => joursActifs(a) >= MIN_JOURS_ANNEE);
  const annees = pleines.length > 0 ? pleines : toutes;
  const resumees = toutes.filter((a) => !annees.includes(a) && joursActifs(a) > 0);

  return (
    <div className="osm-cal">
      {/* Cadre défilant : sur mobile, le calendrier déborde sans élargir la page. */}
      <div
        className="osm-cal__cadre"
        tabIndex={0}
        role="region"
        aria-label="Calendrier des contributions (défilement horizontal)"
      >
        {annees.map((annee) => (
          <Annee key={annee} annee={annee} jours={jours} />
        ))}
      </div>
      {resumees.length > 0 && (
        <p className="osm-cal__resumees">
          {resumees
            .map((a) => `${a} : ${joursActifs(a)} jour${joursActifs(a) > 1 ? 's' : ''}`)
            .join(' · ')}
        </p>
      )}
      <p
        className="osm-cal__legende"
        aria-hidden="true"
        style={{ '--c': couleur ? `var(${couleur})` : 'var(--muted)' } as CSSProperties}
      >
        {comptes.map((c) => (
          <span
            key={c.libelle}
            className="osm-cal__compte"
            style={{ '--c': `var(${c.couleur})` } as CSSProperties}
          >
            {c.libelle}
          </span>
        ))}
        <span>moins</span>
        {[0, 1, 2, 3, 4].map((n) => (
          <span key={n} className="osm-cal__case" data-niveau={n} />
        ))}
        <span>plus</span>
      </p>
    </div>
  );
}

function Annee({ annee, jours }: { annee: number; jours: Record<string, JourOsm> }) {
  const debut = Date.UTC(annee, 0, 1);
  const nbJours = (Date.UTC(annee + 1, 0, 1) - debut) / JOUR_MS;
  // Décalage du 1er janvier : lundi = 0 … dimanche = 6.
  const decalage = (new Date(debut).getUTCDay() + 6) % 7;

  const cases = [];
  const mois = [];
  let total = 0;
  let actifs = 0;
  for (let i = 0; i < nbJours; i += 1) {
    const date = new Date(debut + i * JOUR_MS);
    const cle = date.toISOString().slice(0, 10);
    const jour = jours[cle];
    const n = jour?.modifications ?? 0;
    total += n;
    if (n > 0) actifs += 1;
    if (date.getUTCDate() === 1) {
      mois.push(
        <span
          key={cle}
          className="osm-cal__mois"
          style={{ gridColumn: Math.floor((decalage + i) / 7) + 1 }}
        >
          {moisCourt.format(date)}
        </span>,
      );
    }
    const libelle = [dateLongue.format(date), libelleModifications(n), jour?.compte]
      .filter(Boolean)
      .join(' · ');
    const style: CSSProperties & Record<string, string | number> = {};
    if (i === 0) style.gridRowStart = decalage + 1;
    if (jour) style['--c'] = `var(${jour.couleur})`;
    cases.push(
      <span
        key={cle}
        className="osm-cal__case"
        data-niveau={niveau(n)}
        role="img"
        aria-label={libelle}
        title={libelle}
        style={style}
      />,
    );
  }

  return (
    <div className="osm-cal__annee">
      <p className="osm-cal__titre">
        <span className="osm-cal__an">{annee}</span>
        <span>
          {libelleModifications(total)} · {actifs} jour{actifs > 1 ? 's' : ''}
        </span>
      </p>
      <div className="osm-cal__mois-ligne" aria-hidden="true">
        {mois}
      </div>
      <div className="osm-cal__grille" role="group" aria-label={`Année ${annee}`}>
        {cases}
      </div>
    </div>
  );
}
