import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../components/assetUrl';
import { boutonLigneId } from '../components/ligneIds';
import { BandeCartes } from '../components/BandeCartes';
import { LigneSection } from '../components/LigneSection';
import { NetworkPlan } from '../components/NetworkPlan';
import { PageTitle } from '../components/PageTitle';
import { cv, projetsPublies, realisationsPubliees, site } from '../content';
import { prefersReducedMotion } from '../map/colors';
import './Parcours.css';

const DESCRIPTION = `${site.titre}. ${site.accroche}`;
const LIGNE_PAR_DEFAUT = 'experience';

export function Parcours() {
  const [searchParams, setSearchParams] = useSearchParams();
  const demandee = searchParams.get('ligne');
  // Sans paramètre, l'expérience est ouverte ; un paramètre vide signifie « tout fermé ».
  const ligne = cv.lignes.find((l) => l.id === (demandee ?? LIGNE_PAR_DEFAUT)) ?? null;
  const ligneId = ligne?.id ?? null;
  const explicite = Boolean(demandee);
  const titreRef = useRef<HTMLHeadingElement>(null);
  // Chaque clic sur le plan relance le défilement, même si la section ouverte reste la même.
  const [demande, setDemande] = useState(0);

  // À l'ouverture voulue d'une section : défilement jusqu'à elle, puis focus sur son titre.
  useEffect(() => {
    const titre = titreRef.current;
    if (!ligneId || !titre || !explicite) return;
    titre.closest('section')?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    titre.focus({ preventScroll: true });
  }, [ligneId, explicite, demande]);

  const basculer = useCallback(
    (id: string) => {
      setSearchParams({ ligne: id === ligneId ? '' : id }, { replace: true });
      setDemande((n) => n + 1);
    },
    [ligneId, setSearchParams],
  );

  const fermer = () => {
    if (!ligneId) return;
    setSearchParams({ ligne: '' }, { replace: true });
    // Le focus revient sur la ligne du plan qui vient d'être refermée.
    document.getElementById(boutonLigneId(ligneId))?.focus();
  };

  return (
    <div className="parcours">
      <PageTitle
        title={site.nom}
        documentTitle="Parcours"
        rubrique="parcours"
        variant="accueil"
        description={DESCRIPTION}
      >
        <div className="parcours__intro">
          <div className="parcours__texte">
            {site.intro && <p className="parcours__signature">{site.intro}</p>}
            <p className="parcours__accroche">{site.accroche}</p>
            <p className="parcours__actions">
              <Link
                to={
                  realisationsPubliees
                    ? projetsPublies
                      ? '/realisations'
                      : '/realisations/osm'
                    : '/cartes'
                }
                className="parcours__bouton"
              >
                {realisationsPubliees ? 'Voir mes réalisations' : 'Voir mes cartes'}
              </Link>
              <a
                href={assetUrl(cv.pdf)}
                download="CV-Paul-Goullencourt.pdf"
                className="parcours__bouton"
              >
                Télécharger le CV
              </a>
            </p>
          </div>
        </div>
      </PageTitle>

      <BandeCartes />

      <NetworkPlan lignes={cv.lignes} ouverte={ligneId} onBasculer={basculer} />

      {ligne && <LigneSection key={ligne.id} ref={titreRef} ligne={ligne} onFermer={fermer} />}
    </div>
  );
}
