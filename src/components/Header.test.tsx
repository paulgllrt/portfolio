import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { realisationsPubliees, site } from '../content';
import { Header } from './Header';
import { RUBRIQUES } from './rubriques';

function rendre(chemin: string) {
  render(
    <MemoryRouter initialEntries={[chemin]}>
      <Header />
    </MemoryRouter>,
  );
  return within(screen.getByRole('navigation', { name: 'Navigation principale' }));
}

describe('Header', () => {
  it.runIf(!realisationsPubliees)('sans réalisations publiées, pas de lien Réalisations', () => {
    const nav = rendre('/');
    expect(nav.queryByRole('link', { name: 'Réalisations' })).toBeNull();
  });

  it('affiche le statut court après la signature, avec une pastille décorative', () => {
    rendre('/');
    const statut = screen.getByText(site.statutCourt);
    expect(statut.closest('.site-header__signature')).toHaveTextContent(
      `${site.signature} · ${site.statutCourt}`,
    );
    expect(statut.querySelector('.site-header__point')).toHaveAttribute('aria-hidden', 'true');
  });

  it('affiche un lien pour chaque rubrique', () => {
    const nav = rendre('/');
    for (const rubrique of RUBRIQUES) {
      expect(nav.getByRole('link', { name: rubrique.label }), rubrique.label).toHaveAttribute(
        'href',
        rubrique.path,
      );
    }
  });

  it.each([
    ['/', 'Parcours'],
    ['/cartes', 'Cartes'],
    ...(realisationsPubliees ? [['/realisations/un-projet', 'Réalisations']] : []),
    ['/contact', 'Contact'],
  ])('sur %s, seul « %s » est marqué aria-current="page"', (chemin, actif) => {
    const nav = rendre(chemin);
    for (const rubrique of RUBRIQUES) {
      const lien = nav.getByRole('link', { name: rubrique.label });
      if (rubrique.label === actif) expect(lien).toHaveAttribute('aria-current', 'page');
      else expect(lien, rubrique.label).not.toHaveAttribute('aria-current');
    }
  });
});
