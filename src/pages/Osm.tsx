import { useMemo, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { OsmCalendrier, type JourOsm } from '../components/OsmCalendrier';
import { OsmCarte } from '../components/OsmCarte';
import { texteBrut } from '../components/documentMeta';
import { PageTitle } from '../components/PageTitle';
import { RichText } from '../components/RichText';
import { SousNavRealisations } from '../components/SousNavRealisations';
import { site, type OsmCompte, type OsmDonnees } from '../content';
import osmData from '../content/osm.json';
import './Osm.css';

// Fichier généré par scripts/osm-contributions.py : sa forme est garantie par le script
// (TypeScript infère des types trop étroits pour `points` et `editeurs`).
const OSM = osmData as unknown as OsmDonnees;

const dateLongue = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const moisAnnee = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const nombre = (n: number) => n.toLocaleString('fr-FR');
const date = (jour: string | null) => (jour ? dateLongue.format(new Date(jour)) : '—');
const moisLong = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const mois = (jour: string | null) => (jour ? moisLong.format(new Date(jour)) : '—');

/** « mars – juil. 2024 », « avr. 2025 – nov. 2026 ». */
function periode(premier: string | null, dernier: string | null): string {
  if (!premier || !dernier) return '—';
  const [debut, fin] = [new Date(premier), new Date(dernier)];
  if (premier.slice(0, 7) === dernier.slice(0, 7)) return moisAnnee.format(debut);
  const memeAnnee = premier.slice(0, 4) === dernier.slice(0, 4);
  const gauche = memeAnnee
    ? debut.toLocaleDateString('fr-FR', { month: 'short', timeZone: 'UTC' })
    : moisAnnee.format(debut);
  return `${gauche} – ${moisAnnee.format(fin)}`;
}

function editeurPrincipal(editeurs: Record<string, number>): string {
  const [nom] = Object.entries(editeurs).sort((a, b) => b[1] - a[1])[0] ?? ['—'];
  return nom;
}

/** Les comptes additionnés comme un seul. */
function cumul(comptes: OsmCompte[]) {
  const premiers = comptes.map((c) => c.premier).filter((d): d is string => d !== null);
  const derniers = comptes.map((c) => c.dernier).filter((d): d is string => d !== null);
  const editeurs: Record<string, number> = {};
  for (const c of comptes) {
    for (const [nom, n] of Object.entries(c.editeurs)) editeurs[nom] = (editeurs[nom] ?? 0) + n;
  }
  return {
    premier: premiers.sort()[0] ?? null,
    dernier: derniers.sort().at(-1) ?? null,
    changesets: comptes.reduce((s, c) => s + c.changesets, 0),
    modifications: comptes.reduce((s, c) => s + c.modifications, 0),
    editeurs,
  };
}

const couleur = (variable: string) => ({ '--c': `var(${variable})` }) as CSSProperties;

interface OsmProps {
  /** Données de contribution ; par défaut src/content/osm.json. */
  donnees?: OsmDonnees;
}

export function Osm({ donnees = OSM }: OsmProps) {
  const { titre, texte } = site.intros.osm;
  const { comptes } = donnees;
  const [searchParams, setSearchParams] = useSearchParams();
  const demande = comptes.findIndex((c) => c.pseudo === searchParams.get('compte'));
  const compte = demande >= 0 ? demande : null;
  const choisi = compte === null ? undefined : comptes[compte];

  const total = useMemo(() => cumul(comptes), [comptes]);
  const couleurs = useMemo(() => comptes.map((c) => c.couleur), [comptes]);

  const jours = useMemo(() => {
    const filtres: Record<string, JourOsm> = {};
    for (const [jour, parCompte] of Object.entries(donnees.jours)) {
      let modifications = 0;
      let principal: OsmCompte | undefined;
      let max = 0;
      for (const c of choisi ? [choisi] : comptes) {
        const n = parCompte[c.pseudo] ?? 0;
        modifications += n;
        if (n > max) [max, principal] = [n, c];
      }
      if (principal) {
        filtres[jour] = { modifications, compte: principal.contexte, couleur: principal.couleur };
      }
    }
    return filtres;
  }, [donnees, comptes, choisi]);

  const choisir = (index: number | null) => {
    const cible = index === null ? undefined : comptes[index];
    setSearchParams(cible ? { compte: cible.pseudo } : {}, { replace: true });
  };

  const filtre = (
    <span className="osm__filtre">
      {choisi ? (
        <>
          <span className="osm-pastille" style={couleur(choisi.couleur)} aria-hidden="true" />
          {choisi.contexte}
        </>
      ) : (
        'tous les comptes'
      )}
    </span>
  );

  // Axe de la frise : du 1er janvier de la première année au 31 décembre de la dernière.
  const anneeDebut = Number((total.premier ?? donnees.genere).slice(0, 4));
  const anneeFin = Number((total.dernier ?? donnees.genere).slice(0, 4));
  const debutAxe = Date.UTC(anneeDebut, 0, 1);
  const finAxe = Date.UTC(anneeFin + 1, 0, 1);
  const position = (jour: string) =>
    ((new Date(jour).getTime() - debutAxe) / (finAxe - debutAxe)) * 100;
  const annees = Array.from({ length: anneeFin - anneeDebut + 1 }, (_, i) => anneeDebut + i);
  const joursActifs = (c: OsmCompte) =>
    Object.values(donnees.jours).filter((j) => (j[c.pseudo] ?? 0) > 0).length;

  return (
    <>
      <PageTitle rubrique="realisations" title={titre} description={texteBrut(texte)}>
        <SousNavRealisations />
        <div className="osm__intro">
          <RichText text={texte} />
        </div>
      </PageTitle>

      <p className="osm__resume">
        Au total, {nombre(total.modifications)} modifications en {nombre(total.changesets)}{' '}
        changesets, sur {nombre(Object.keys(donnees.jours).length)} jours entre{' '}
        {mois(total.premier)} et {mois(total.dernier)}.
        <span className="osm__source">Données figées au {date(donnees.genere)}.</span>
      </p>

      <section className="osm__bloc" aria-labelledby="osm-comptes">
        <div className="osm__entete">
          <h2 id="osm-comptes" className="osm__sous-titre">
            Mes comptes
          </h2>
          <button
            type="button"
            className="osm-frise__tous"
            aria-pressed={compte === null}
            onClick={() => choisir(null)}
          >
            Tous les comptes
          </button>
        </div>
        <p className="osm__aide">
          Un clic sur une ligne l’isole dans le calendrier et sur la carte.
        </p>

        <div className="osm-frise">
          <ol className="osm-frise__axe" aria-hidden="true">
            {annees.map((a) => (
              <li
                key={a}
                style={{ left: `${position(`${a}-01-01`)}%` } as CSSProperties}
                className="osm-frise__annee"
              >
                {a}
              </li>
            ))}
          </ol>
          <ul className="osm-frise__lignes">
            {comptes.map((c, index) => {
              const actif = index === compte;
              const efface = compte !== null && !actif;
              const debut = position(c.premier ?? donnees.genere);
              const fin = position(c.dernier ?? donnees.genere);
              return (
                <li
                  key={c.pseudo}
                  className={`osm-frise__ligne${efface ? ' osm-frise__ligne--effacee' : ''}`}
                  style={couleur(c.couleur)}
                >
                  <button
                    type="button"
                    className="osm-frise__bouton"
                    aria-pressed={actif}
                    onClick={() => choisir(actif ? null : index)}
                  >
                    <span className="osm-frise__nom">{c.contexte}</span>
                    <span className="osm-frise__chiffres">
                      {nombre(c.modifications)} modifications · {nombre(c.changesets)} changesets
                    </span>
                    <span className="osm-frise__chiffres">
                      {nombre(joursActifs(c))} jours · {periode(c.premier, c.dernier)} ·{' '}
                      {editeurPrincipal(c.editeurs)}
                    </span>
                  </button>
                  <span className="osm-frise__piste" aria-hidden="true">
                    <span
                      className="osm-frise__trace"
                      style={{ left: `${debut}%`, width: `${Math.max(fin - debut, 0.5)}%` }}
                    />
                  </span>
                  <a className="osm-frise__profil" href={c.profil} rel="noopener noreferrer">
                    {c.pseudo}
                    <span className="visually-hidden"> (profil OpenStreetMap)</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <div className="osm__vues">
        <section className="osm__bloc osm__bloc--calendrier" aria-labelledby="osm-calendrier">
          <h2 id="osm-calendrier" className="osm__sous-titre">
            Jour par jour · {filtre}
          </h2>
          <OsmCalendrier
            jours={jours}
            couleur={choisi?.couleur ?? null}
            comptes={(choisi ? [choisi] : comptes).map((c) => ({
              libelle: c.contexte,
              couleur: c.couleur,
            }))}
          />
        </section>

        <section className="osm__bloc osm__bloc--carte" aria-labelledby="osm-carte">
          <h2 id="osm-carte" className="osm__sous-titre">
            Où j’ai contribué · {filtre}
          </h2>
          <OsmCarte
            points={donnees.points}
            couleurs={couleurs}
            compte={compte}
            libelle={choisi?.contexte ?? 'tous les comptes'}
          />
        </section>
      </div>
    </>
  );
}
