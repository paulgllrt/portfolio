import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Carrousel } from './Carrousel';

const images = ['a.webp', 'b.webp', 'c.webp'];

describe('Carrousel', () => {
  it('change d’image avec les boutons, les points et Maj + flèches', () => {
    render(<Carrousel titre="Carte" images={images} />);
    expect(screen.getByAltText('Carte, image 1 sur 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Image suivante/ }));
    expect(screen.getByAltText('Carte, image 2 sur 3')).toBeInTheDocument();
    expect(screen.getByText('2 / 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Image 3 sur 3' }));
    expect(screen.getByAltText('Carte, image 3 sur 3')).toBeInTheDocument();

    const groupe = screen.getByRole('group');
    fireEvent.keyDown(groupe, { key: 'ArrowLeft', shiftKey: true });
    expect(screen.getByAltText('Carte, image 2 sur 3')).toBeInTheDocument();
    fireEvent.keyDown(groupe, { key: 'ArrowLeft' });
    expect(screen.getByAltText('Carte, image 2 sur 3')).toBeInTheDocument();
  });

  it('ne dépasse pas les bornes', () => {
    render(<Carrousel titre="Carte" images={images} />);
    const precedente = screen.getByRole('button', { name: /Image précédente/ });
    expect(precedente).toBeDisabled();
    const groupe = screen.getByRole('group');
    fireEvent.keyDown(groupe, { key: 'ArrowLeft', shiftKey: true });
    expect(screen.getByText('1 / 3')).toBeInTheDocument();

    for (let i = 0; i < 5; i++) fireEvent.keyDown(groupe, { key: 'ArrowRight', shiftKey: true });
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Image suivante/ })).toBeDisabled();
  });

  it('n’affiche aucune commande pour une seule image', () => {
    render(<Carrousel titre="Carte" images={['a.webp']} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});
