import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { depots } from '../content';
import { Code } from './Code';

describe('Code', () => {
  it('liste chaque dépôt avec son lien GitHub', () => {
    render(
      <MemoryRouter>
        <Code />
      </MemoryRouter>,
    );
    expect(depots.length).toBeGreaterThan(0);
    for (const d of depots) {
      expect(screen.getByRole('link', { name: new RegExp(d.nom) })).toHaveAttribute('href', d.url);
    }
  });
});
