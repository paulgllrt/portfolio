import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { realisationsPubliees, savoirs } from '../content';
import { CompetencesGrid } from './CompetencesGrid';
import { PICTOS_COMPETENCES } from './pictosCompetences';

const rendre = () =>
  render(
    <MemoryRouter>
      <CompetencesGrid />
    </MemoryRouter>,
  );

describe('Grille des compétences', () => {
  it.runIf(realisationsPubliees)('un outil avec techno mène aux réalisations', () => {
    rendre();
    expect(screen.getByRole('link', { name: /Python/ })).toHaveAttribute(
      'href',
      '/realisations?techno=Python',
    );
  });

  it.runIf(!realisationsPubliees)('sans réalisations publiées, aucun lien d’outil', () => {
    rendre();
    expect(screen.queryAllByRole('link')).toEqual([]);
  });

  it('un outil sans techno n’est pas un lien', () => {
    rendre();
    expect(screen.getByText('PostgreSQL / PostGIS')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /PostgreSQL/ })).toBeNull();
  });

  it('chaque outil a un logo ou, à défaut, un pictogramme au trait (sauf choix éditorial : carte sans visuel)', () => {
    const SANS_VISUEL = ['releves-gnss-rtk-centipede'];
    const sans = savoirs
      .filter((s) => !s.logo && !PICTOS_COMPETENCES[s.id] && !SANS_VISUEL.includes(s.id))
      .map((s) => s.id);
    expect(sans).toEqual([]);
    const inutiles = Object.keys(PICTOS_COMPETENCES).filter((id) => {
      const s = savoirs.find((x) => x.id === id);
      return !s || s.logo;
    });
    expect(inutiles).toEqual([]);
  });

  it('tous les outils ont la même carte ; les logos ont des dimensions', () => {
    const { container } = rendre();
    expect(container.querySelectorAll('.outil__carte')).toHaveLength(savoirs.length);
    const images = container.querySelectorAll('img.outil__logo');
    expect(images).toHaveLength(savoirs.filter((s) => s.logo).length);
    for (const img of images) {
      expect(img).toHaveAttribute('alt', '');
      expect(img).toHaveAttribute('width', '112');
      expect(img).toHaveAttribute('height', '48');
      expect(img).toHaveAttribute('loading', 'lazy');
    }
    expect(within(container).queryAllByText(/^Aussi :/)).toEqual([]);
  });
});
