import { useCallback, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { assetUrl } from '../components/assetUrl';
import { CarteDetails } from '../components/CarteDetails';
import { CarteMedia } from '../components/CarteMedia';
import { CartesGrille } from '../components/CartesGrille';
import { texteBrut } from '../components/documentMeta';
import { FilterButtons } from '../components/FilterButtons';
import { Lightbox } from '../components/Lightbox';
import { PageTitle } from '../components/PageTitle';
import { RichText } from '../components/RichText';
import { cartes, codeJour, site } from '../content';
import './Cartes.css';

// Éditions, de la plus récente à la plus ancienne.
const EDITIONS = [...new Set(cartes.map((c) => c.annee))]
  .sort((a, b) => b - a)
  .map((annee) => ({
    valeur: String(annee),
    libelle: String(annee),
    total: cartes.filter((c) => c.annee === annee).length,
  }));

export function Cartes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { id: idChemin } = useParams();
  const navigate = useNavigate();
  // `?carte=<id>` ou `/cartes/<id>` ouvre la modale de cette carte, dans son édition.
  const demandee = cartes.find((c) => c.id === (idChemin ?? searchParams.get('carte')));
  const edition =
    EDITIONS.find((e) => e.valeur === searchParams.get('annee'))?.valeur ??
    (demandee ? String(demandee.annee) : EDITIONS[0]?.valeur);
  const visibles = cartes
    .filter((c) => String(c.annee) === edition)
    .sort((a, b) => a.jour - b.jour);

  // L'adresse est la source de vérité : la modale suit chaque changement de route.
  const ouverte = demandee ? visibles.findIndex((c) => c.id === demandee.id) : -1;
  const carteOuverte = ouverte >= 0 ? visibles[ouverte] : undefined;

  const ouvrir = useCallback(
    (index: number | null) => {
      setSearchParams(
        (precedents) => {
          const suivants = new URLSearchParams(precedents);
          const carte = index === null ? undefined : visibles[index];
          if (carte) {
            suivants.set('carte', carte.id);
            suivants.set('annee', String(carte.annee));
          } else {
            suivants.delete('carte');
          }
          return suivants;
        },
        { replace: true },
      );
    },
    // `visibles` est recalculé à chaque rendu depuis `edition`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [edition, setSearchParams],
  );

  // `/cartes/<id>` est converti en `/cartes?carte=<id>`.
  useEffect(() => {
    if (!idChemin) return;
    const carte = cartes.find((c) => c.id === idChemin);
    const cible = carte ? `/cartes?carte=${carte.id}&annee=${carte.annee}` : '/cartes';
    navigate(cible, { replace: true });
  }, [idChemin, navigate]);

  const majParametre = (cle: string, valeur: string) => {
    const suivants = new URLSearchParams(searchParams);
    suivants.set(cle, valeur);
    setSearchParams(suivants, { replace: true });
  };

  return (
    <>
      <PageTitle rubrique="cartes" description={texteBrut(site.intros.cartes)}>
        <div className="cartes__intro">
          <RichText text={site.intros.cartes} />
        </div>
      </PageTitle>

      <div className="cartes__controles">
        <FilterButtons
          label="Édition"
          options={EDITIONS}
          active={edition ?? null}
          onChange={(valeur) => {
            if (valeur) majParametre('annee', valeur);
          }}
        />
      </div>

      <CartesGrille cartes={visibles} onOpen={ouvrir} />

      <Lightbox
        total={visibles.length}
        index={carteOuverte ? ouverte : null}
        onChange={ouvrir}
        src={carteOuverte ? assetUrl(carteOuverte.image) : undefined}
        media={
          carteOuverte && (
            <CarteMedia
              key={carteOuverte.id}
              carte={carteOuverte}
              imageClassName="lightbox__image"
            />
          )
        }
        label={carteOuverte ? `${codeJour(carteOuverte)} · ${carteOuverte.theme}` : 'Carte'}
        variant="cote"
      >
        {carteOuverte && <CarteDetails carte={carteOuverte} />}
      </Lightbox>
    </>
  );
}
