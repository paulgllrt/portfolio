import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CarteSources } from './CarteSources';

describe('CarteSources', () => {
  it('affiche données, traitement et vues', () => {
    render(<CarteSources carte={{ sources: 'IGN', traitement: 'Python', vues: '1 200 vues' }} />);
    expect(screen.getByText('Données').nextSibling).toHaveTextContent('IGN');
    expect(screen.getByText('Traitement').nextSibling).toHaveTextContent('Python');
    expect(screen.getByText('1 200 vues')).toBeInTheDocument();
    expect(screen.getByText('LinkedIn')).toBeInTheDocument();
  });

  it('omet les lignes dont le champ manque', () => {
    render(<CarteSources carte={{ sources: 'IGN' }} />);
    expect(screen.getByText('Données')).toBeInTheDocument();
    expect(screen.queryByText('Traitement')).not.toBeInTheDocument();
    expect(screen.queryByText('LinkedIn')).not.toBeInTheDocument();
  });

  it('affiche le chiffre puis le lien externe', () => {
    render(<CarteSources carte={{ vues: '1 200 vues', lien: 'https://exemple.test/post' }} />);
    expect(screen.getByText('1 200 vues')).toBeInTheDocument();
    const lien = screen.getByRole('link', {
      name: 'Voir le post sur LinkedIn (nouvel onglet)',
    });
    expect(lien).toHaveAttribute('href', 'https://exemple.test/post');
    expect(lien).toHaveAttribute('target', '_blank');
    expect(lien).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('n’affiche que le lien sans `vues`', () => {
    render(<CarteSources carte={{ lien: 'https://exemple.test/post' }} />);
    expect(screen.getByRole('link')).toBeInTheDocument();
    expect(screen.queryByText('LinkedIn')).not.toBeInTheDocument();
  });

  it('n’affiche que le chiffre sans `lien`', () => {
    render(<CarteSources carte={{ vues: '1 200 vues' }} />);
    expect(screen.getByText('1 200 vues')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('ne rend rien sans aucun champ', () => {
    const { container } = render(<CarteSources carte={{}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
