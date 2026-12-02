import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { site } from '../content';
import { Contact } from './Contact';

describe('Contact', () => {
  it('affiche le bloc CV : aperçu et téléchargement', () => {
    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>,
    );
    const apercu = screen.getByRole('img', { name: 'Aperçu du CV de Paul Goullencourt (PDF)' });
    expect(apercu.closest('a')).toHaveAttribute('target', '_blank');
    expect(apercu.closest('a')).toHaveAttribute('href', expect.stringMatching(/cv\.pdf$/));
    expect(screen.getByRole('link', { name: 'Télécharger le CV' })).toHaveAttribute('download');
  });

  it('affiche le statut de recherche une seule fois, juste avant le bouton de téléchargement', () => {
    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>,
    );
    expect(screen.getAllByText(site.recherche)).toHaveLength(1);
    const statut = screen.getByText(site.recherche);
    expect(statut.nextElementSibling).toBe(screen.getByRole('link', { name: 'Télécharger le CV' }));
  });

  it('affiche les libellés des liens externes avec l’URL complète', () => {
    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /LinkedIn\s*Paul Goullencourt/ })).toHaveAttribute(
      'href',
      site.liens.linkedin,
    );
    expect(screen.getByRole('link', { name: /GitHub\s*paulgllrt/ })).toHaveAttribute(
      'href',
      site.liens.github,
    );
    expect(screen.queryByText(/linkedin\.com/)).not.toBeInTheDocument();
  });

  it('propose le bouton Copier', () => {
    render(
      <MemoryRouter>
        <Contact />
      </MemoryRouter>,
    );
    expect(screen.getByRole('button', { name: 'Copier' })).toBeInTheDocument();
    expect(screen.getByText(site.email)).toBeInTheDocument();
  });
});
