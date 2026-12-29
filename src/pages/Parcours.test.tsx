import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it } from 'vitest';
import { cartes, cv, projetsPublies, realisationsPubliees, site } from '../content';
import { Parcours } from './Parcours';

// jsdom ne mesure rien : le plan a besoin d'une largeur pour être dessiné.
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 1000 });
  globalThis.ResizeObserver = class {
    rappel: ResizeObserverCallback;
    constructor(rappel: ResizeObserverCallback) {
      this.rappel = rappel;
    }
    observe() {
      this.rappel([], this);
    }
    unobserve() {}
    disconnect() {}
  };
});

function rendre(chemin = '/') {
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <Parcours />
    </MemoryRouter>,
  );
}

describe('Parcours (plan de réseau)', () => {
  it('affiche le h1 au nom de Paul et ouvre l’expérience par défaut, sans déplacer le focus', () => {
    rendre();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Paul Goullencourt' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: realisationsPubliees ? 'Voir mes réalisations' : 'Voir mes cartes',
      }),
    ).toHaveAttribute(
      'href',
      realisationsPubliees ? (projetsPublies ? '/realisations' : '/realisations/osm') : '/cartes',
    );
    expect(screen.getByRole('button', { name: /Expérience/ })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Expérience' })).not.toHaveFocus();
  });

  it('ouvre une seule section à la fois, avec focus sur son titre', () => {
    rendre();
    const experience = screen.getByRole('button', { name: /Expérience/ });
    const formation = screen.getByRole('button', { name: /Formation/ });

    fireEvent.click(formation);
    expect(experience).toHaveAttribute('aria-expanded', 'false');
    expect(formation).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'Formation' })).toHaveFocus();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  });

  it('s’ouvre depuis ?ligne= et se referme avec « Fermer » sans rouvrir l’expérience', () => {
    rendre('/?ligne=competences');
    expect(screen.getByRole('heading', { level: 2, name: 'Compétences' })).toBeInTheDocument();
    expect(screen.getByText('QGIS')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Compétences/ })).toHaveFocus();
  });

  it('ferme l’expérience ouverte par défaut', () => {
    rendre();
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('affiche le logo des structures dans l’expérience, sans le nom en double', () => {
    rendre();
    const logo = screen.getByRole('img', { name: 'SNCF Connect & Tech' });
    expect(logo).toHaveAttribute('height', '40');
    expect(logo).toHaveAttribute('loading', 'lazy');
  });

  it('affiche l’accroche seule, sans phrase de recherche', () => {
    rendre();
    expect(screen.getByText(site.accroche)).toBeInTheDocument();
    expect(screen.queryByText(site.recherche)).toBeNull();
    expect(screen.queryByRole('list', { name: 'Chiffres clés' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Voir la vidéo/ })).toBeNull();
  });

  it('propose le téléchargement du CV, sans aperçu', () => {
    rendre();
    const lien = screen.getByRole('link', { name: 'Télécharger le CV' });
    expect(lien).toHaveAttribute('href', expect.stringMatching(/cv\.pdf$/));
    expect(lien).toHaveAttribute('download');
    expect(screen.queryByRole('img', { name: /Aperçu du CV/ })).toBeNull();
  });

  it.runIf(projetsPublies)(
    'garde les captures des puces et ajoute un lien vers les réalisations de SNCF Connect & Tech',
    () => {
      rendre();
      expect(
        screen.getByRole('complementary', { name: 'Images : SNCF Connect & Tech' }),
      ).toBeInTheDocument();
      expect(
        screen
          .getAllByRole('link', { name: 'Voir les réalisations' })
          .map((l) => l.getAttribute('href')),
      ).toContain(`/realisations?structure=${encodeURIComponent('SNCF Connect & Tech')}`);
    },
  );

  it.runIf(!projetsPublies)(
    'sans fiches projets publiées, aucun lien vers une fiche ou la liste des projets',
    () => {
      rendre();
      const liens = screen.queryAllByRole('link').map((l) => l.getAttribute('href') ?? '');
      const versFiches = liens.filter(
        (h) =>
          h.startsWith('/realisations') &&
          !h.startsWith('/realisations/osm') &&
          !h.startsWith('/realisations/code'),
      );
      expect(versFiches).toEqual([]);
    },
  );

  it.each([
    ['sncf', 'Expérience', 2],
    ['master', 'Formation', 2],
    ['licence', 'Formation', 1],
  ])('le plan affiche les lignes de dates de « %s » sans coupure', (id, ligne, nombre) => {
    rendre();
    const attendues =
      cv.lignes.find((l) => l.nom === ligne)?.stations.find((s) => s.id === id)?.periodes ?? [];
    expect(attendues).toHaveLength(nombre);
    const station = screen
      .getByRole('list', { name: `Étapes : ${ligne}` })
      .querySelector(`[data-mesure="station:${id}"]`);
    const lignes = [...(station?.querySelectorAll('.periode') ?? [])];
    expect(lignes.map((l) => l.textContent)).toEqual(attendues);
    // Lieu déjà dans le sous-titre : pas de ligne de repli « période · lieu ».
    expect(station?.querySelector('.np-station__meta')).toBeNull();
    for (const l of lignes) {
      const [date, statut] = attendues[lignes.indexOf(l)]?.split(' · ') ?? [];
      expect(l.querySelector('.periode__date')).toHaveTextContent(date ?? '');
      if (statut) expect(l.querySelector('.periode__statut')).toHaveTextContent(statut);
    }
  });

  it('affiche la bande de 8 cartes « accueil » et le lien vers toutes les cartes', () => {
    rendre();
    const attendues = cartes.filter((c) => c.accueil);
    expect(attendues).toHaveLength(8);
    const ids = within(screen.getByRole('region', { name: /30 Day Map Challenge/ }))
      .getAllByRole('link', { name: (n) => attendues.some((c) => c.titre === n) })
      .map((l) => l.getAttribute('href')?.replace('/cartes?carte=', ''));
    expect(ids).toEqual([
      '2026-j08',
      '2026-j03',
      '2026-j05',
      '2026-j11',
      '2026-j19',
      '2026-j25',
      '2026-j26',
      '2026-j29',
    ]);
    expect(new Set(ids).size).toBe(8);
    for (const carte of attendues) {
      expect(screen.getByRole('link', { name: carte.titre })).toHaveAttribute(
        'href',
        `/cartes?carte=${carte.id}`,
      );
    }
    expect(screen.getByRole('link', { name: 'Voir les 30 cartes' })).toHaveAttribute(
      'href',
      '/cartes',
    );
  });
});
