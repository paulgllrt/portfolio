import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { cv, etapeParcours } from '../content';
import { DetailEtapes } from './DetailEtapes';

const station = (id: string) => {
  const s = cv.lignes.flatMap((l) => l.stations).find((x) => x.id === id);
  if (!s) throw new Error(id);
  return s;
};

describe('DetailEtapes', () => {
  it('Master : deux sous-blocs M2 et M1 avec texte et apprentissages', () => {
    render(<DetailEtapes station={station('master')} />);
    expect(screen.getByRole('heading', { name: 'M2 · Lyon 2' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'M1 · Saint-Étienne' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: 'Ce que j’y ai appris' })).toHaveLength(2);
    expect(screen.getByText(etapeParcours('lyon-m2')?.texte ?? '')).toBeInTheDocument();
    expect(
      screen.getByText(etapeParcours('saint-etienne-m1')?.appris[0] ?? ''),
    ).toBeInTheDocument();
  });

  it('Licence : un seul bloc sans sous-titre de période, sans lien tant que cv.json n’en a pas', () => {
    render(<DetailEtapes station={station('licence')} />);
    expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /Liens/ })).not.toBeInTheDocument();
  });

  it('rend les liens externes en nouvel onglet', () => {
    render(
      <DetailEtapes
        station={{
          ...station('licence'),
          liensExternes: [{ libelle: 'Plaquette', url: 'https://exemple.fr/p.pdf' }],
        }}
      />,
    );
    const lien = screen.getByRole('link', { name: /Plaquette/ });
    expect(lien).toHaveAttribute('target', '_blank');
    expect(lien).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
