import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { realisationsPubliees } from './content';

describe('App · routes', () => {
  beforeEach(() => {
    window.location.hash = '';
  });

  const fermees = realisationsPubliees ? [] : ['#/realisations', '#/realisations/une-etape'];
  it.each([...fermees, '#/savoirs', '#/cv'])('redirige %s vers l’accueil', async (hash) => {
    window.location.hash = hash;
    render(<App />);
    await screen.findByRole('heading', { level: 1 });
    expect(window.location.hash).toBe('#/');
  });

  it('affiche la page 404 pour une adresse inconnue', async () => {
    window.location.hash = '#/nulle-part';
    render(<App />);
    expect(await screen.findByText('Page introuvable')).toBeInTheDocument();
  });
});
