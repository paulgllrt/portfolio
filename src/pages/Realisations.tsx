import { useSearchParams } from 'react-router-dom';
import { FeaturedRealisation } from '../components/FeaturedRealisation';
import { texteBrut } from '../components/documentMeta';
import { PageTitle } from '../components/PageTitle';
import { RealisationsTable } from '../components/RealisationsTable';
import { RichText } from '../components/RichText';
import { SousNavRealisations } from '../components/SousNavRealisations';
import { realisations, site } from '../content';
import './Realisations.css';

function compterTechnos(liste: typeof realisations) {
  const totals = new Map<string, number>();
  for (const r of liste) {
    for (const t of r.technos) totals.set(t, (totals.get(t) ?? 0) + 1);
  }
  return [...totals]
    .map(([nom, total]) => ({ nom, total }))
    .sort((a, b) => b.total - a.total || a.nom.localeCompare(b.nom, 'fr'));
}

export function Realisations() {
  const [searchParams, setSearchParams] = useSearchParams();
  const demandee = searchParams.get('structure');
  const structure = realisations.some((r) => r.structure === demandee) ? demandee : null;
  const portee = structure ? realisations.filter((r) => r.structure === structure) : realisations;
  const technos = compterTechnos(portee);
  const requested = searchParams.get('techno');
  const active = technos.some((t) => t.nom === requested) ? requested : null;
  const visibles = active ? portee.filter((r) => r.technos.includes(active)) : portee;
  const aLaUne = visibles.find((r) => r.aLaUne);

  const maj = (techno: string | null, struct: string | null) => {
    const params: Record<string, string> = {};
    if (techno) params.techno = techno;
    if (struct) params.structure = struct;
    setSearchParams(params, { replace: true });
  };

  return (
    <>
      <PageTitle rubrique="realisations" description={texteBrut(site.intros.realisations)}>
        <SousNavRealisations />
        <div className="realisations__intro">
          <RichText text={site.intros.realisations} />
        </div>
      </PageTitle>

      {structure && (
        <p className="realisations__structure">
          Structure : {structure}{' '}
          <button type="button" onClick={() => maj(active, null)}>
            Retirer ce filtre
          </button>
        </p>
      )}

      {active && (
        <p className="realisations__structure">
          Outil : {active}{' '}
          <button type="button" onClick={() => maj(null, structure)}>
            Retirer ce filtre
          </button>
        </p>
      )}

      {aLaUne && <FeaturedRealisation realisation={aLaUne} />}

      <section className="realisations__liste" aria-labelledby="realisations-liste-titre">
        <h2 id="realisations-liste-titre" className="realisations__liste-titre">
          {active ? `Réalisations · ${active}` : 'Toutes les réalisations'}
        </h2>
        <RealisationsTable realisations={visibles} />
      </section>
    </>
  );
}
