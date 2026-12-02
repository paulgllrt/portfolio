import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site } from '../content';
import { CopyEmail } from './CopyEmail';

describe('CopyEmail', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
  });

  it('copie l’e-mail de site.json dans le presse-papiers', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    render(<CopyEmail email={site.email} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copier' }));

    expect(writeText).toHaveBeenCalledWith(site.email);
    expect(await screen.findByText('Copié')).toBeInTheDocument();
  });

  it('sélectionne l’adresse si le presse-papiers est indisponible', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });

    render(<CopyEmail email={site.email} />);
    fireEvent.click(screen.getByRole('button', { name: 'Copier' }));

    expect(await screen.findByText(/Adresse sélectionnée/)).toBeInTheDocument();
    expect(window.getSelection()?.toString()).toBe(site.email);
  });
});
