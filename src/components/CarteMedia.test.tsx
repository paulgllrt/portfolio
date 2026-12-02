import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cartes } from '../content';
import { CarteMedia } from './CarteMedia';

const j13 = cartes.find((c) => c.id === '2026-j13');

function reduit(valeur: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: valeur && q.includes('reduce'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe('CarteMedia', () => {
  it('affiche la vidéo de J13 avec lecture automatique et un bouton pause', () => {
    if (!j13) throw new Error('2026-j13 introuvable');
    reduit(false);
    const { container } = render(<CarteMedia carte={j13} />);
    const video = container.querySelector('video');
    expect(video).not.toBeNull();
    expect(video?.autoplay).toBe(true);
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.getAttribute('poster')).toContain('j13.webp');
    expect(container.querySelector('source')?.getAttribute('src')).toContain('j13.mp4');
    expect(screen.getByRole('button', { name: 'Mettre la vidéo en pause' })).toBeInTheDocument();
  });

  it('sans animation (reduced motion) : pas de lecture automatique, bouton lecture', () => {
    if (!j13) throw new Error('2026-j13 introuvable');
    reduit(true);
    const { container } = render(<CarteMedia carte={j13} />);
    expect(container.querySelector('video')?.autoplay).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Lire la vidéo' }));
  });

  it('garde l’image pour une carte sans vidéo', () => {
    const autre = cartes.find((c) => !c.video);
    if (!autre) throw new Error('aucune carte');
    reduit(false);
    const { container } = render(<CarteMedia carte={autre} />);
    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).not.toBeNull();
  });
});
