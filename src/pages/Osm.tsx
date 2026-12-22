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

  const chiffres: { cle: string; unite: string; total: number; parCompte: number[] }[] = [
    {
      cle: 'modifications',
      unite: 'modifications',
      total: total.modifications,
      parCompte: comptes.map((c) => c.modifications),
    },
    {
      cle: 'changesets',
      unite: 'changesets',
      total: total.changesets,
      parCompte: comptes.map((c) => c.changesets),
    },
    {
      cle: 'jours',
      unite: 'jours de contribution',
      total: Object.keys(donnees.jours).length,
      parCompte: comptes.map(
        (c) => Object.values(donnees.jours).filter((j) => (j[c.pseudo] ?? 0) > 0).length,
      ),
    },
  ];

  return (
    <>
      <PageTitle rubrique="realisations" title={titre} description={texteBrut(texte)}>
        <SousNavRealisations />
        <div className="osm__intro">
          <RichText text={texte} />
        </div>
      </PageTitle>

      <section className="osm__bloc" aria-labelledby="osm-chiffres">
        <h2 id="osm-chiffres" className="osm__sous-titre">
          En chiffres, de {mois(total.premier)} à {mois(total.dernier)}
        </h2>
        <dl className="osm-chiffres">
          {chiffres.map((ch) => (
            <div key={ch.cle} className="osm-chiffres__item">
              <dt className="osm-chiffres__unite">{ch.unite}</dt>
              <dd className="osm-chiffres__total">{nombre(ch.total)}</dd>
              <dd className="osm-chiffres__barre" aria-hidden="true">
                {comptes.map((c, i) =>
                  (ch.parCompte[i] ?? 0) > 0 ? (
                    <span
                      key={c.pseudo}
                      className={
                        compte === null || compte === i
                          ? 'osm-chiffres__part'
                          : 'osm-chiffres__part osm-chiffres__part--effacee'
                      }
                      style={{ ...couleur(c.couleur), flexGrow: ch.parCompte[i] ?? 0 }}
                      title={`${c.contexte} : ${nombre(ch.parCompte[i] ?? 0)} ${ch.unite}`}
                    />
                  ) : null,
                )}
              </dd>
              <dd>
                <ul className="osm-chiffres__detail">
                  {comptes.map((c, i) => (
                    <li
                      key={c.pseudo}
                      className={compte === null || compte === i ? undefined : 'osm-efface'}
                    >
                      <span
                        className="osm-pastille"
                        style={couleur(c.couleur)}
                        aria-hidden="true"
                      />
                      <span className="osm-chiffres__compte">{c.contexte}</span>
                      <span className="osm-chiffres__valeur">{nombre(ch.parCompte[i] ?? 0)}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
        <p className="osm__source">Données OpenStreetMap figées au {date(donnees.genere)}.</p>
      </section>

      <div className="osm-filtres" role="group" aria-label="Afficher sur la carte et le calendrier">
        <span className="osm-filtres__libelle" aria-hidden="true">
          Afficher :
        </span>
        <button
          type="button"
          className="osm-filtres__bouton"
          aria-pressed={compte === null}
          onClick={() => choisir(null)}
        >
          Tous les comptes
        </button>
        {comptes.map((c, index) => (
          <button
            key={c.pseudo}
            type="button"
            className="osm-filtres__bouton"
            aria-pressed={index === compte}
            onClick={() => choisir(index === compte ? null : index)}
          >
            <span className="osm-pastille" style={couleur(c.couleur)} aria-hidden="true" />
            {c.contexte}
          </button>
        ))}
      </div>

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

      <section className="osm__bloc" aria-labelledby="osm-comptes">
        <h2 id="osm-comptes" className="osm__sous-titre">
          Détail par compte
        </h2>
        <table className="osm-comptes">
          <thead>
            <tr>
              <th scope="col">compte</th>
              <th scope="col" className="osm-comptes__nombre">
                changesets
              </th>
              <th scope="col" className="osm-comptes__nombre">
                modifications
              </th>
              <th scope="col">période</th>
              <th scope="col">éditeur</th>
              <th scope="col">profil OSM</th>
            </tr>
          </thead>
          <tbody>
            {comptes.map((c) => (
              <tr key={c.pseudo}>
                <th scope="row">
                  <span className="osm-pastille" style={couleur(c.couleur)} aria-hidden="true" />
                  {c.contexte}
                </th>
                <td className="osm-comptes__nombre" data-unite="changesets">
                  {nombre(c.changesets)}
                </td>
                <td className="osm-comptes__nombre" data-unite="modifications">
                  {nombre(c.modifications)}
                </td>
                <td>{periode(c.premier, c.dernier)}</td>
                <td>{editeurPrincipal(c.editeurs)}</td>
                <td>
                  <a className="osm-comptes__profil" href={c.profil} rel="noopener noreferrer">
                    {c.pseudo}
                    <span className="visually-hidden"> (profil OpenStreetMap)</span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td className="osm-comptes__nombre" data-unite="changesets">
                {nombre(total.changesets)}
              </td>
              <td className="osm-comptes__nombre" data-unite="modifications">
                {nombre(total.modifications)}
              </td>
              <td>{periode(total.premier, total.dernier)}</td>
              <td>{editeurPrincipal(total.editeurs)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </section>
    </>
  );
}
