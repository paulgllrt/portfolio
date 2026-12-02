import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RichText } from './RichText';

const rendu = (text: string) =>
  render(
    <MemoryRouter>
      <RichText text={text} />
    </MemoryRouter>,
  );

describe('RichText', () => {
  it('sépare les paragraphes et échappe le HTML', () => {
    const { container } = rendu('Un <b>test</b>\n\nDeux');
    expect(container.querySelectorAll('p')).toHaveLength(2);
    expect(container.querySelector('b')).toBeNull();
  });

  it('accepte les liens internes et https avec rel sécurisé', () => {
    rendu('[Cartes](/cartes) et [Site](https://exemple.fr/x)');
    expect(screen.getByRole('link', { name: 'Cartes' })).toHaveAttribute('href', '/cartes');
    const externe = screen.getByRole('link', { name: 'Site' });
    expect(externe).toHaveAttribute('href', 'https://exemple.fr/x');
    expect(externe).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it.each(['javascript:alert(1)', 'data:text/html,x', 'http://exemple.fr', '//exemple.fr'])(
    'n’émet aucun lien pour la cible %s',
    (cible) => {
      rendu(`[Piège](${cible})`);
      expect(screen.queryByRole('link')).toBeNull();
      expect(screen.getByText(/Piège/)).toBeInTheDocument();
    },
  );
});
