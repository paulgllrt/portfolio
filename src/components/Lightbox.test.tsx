import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Lightbox } from './Lightbox';

function Harnais() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <button type="button" onClick={() => setIndex(0)}>
        Ouvrir
      </button>
      <Lightbox total={2} index={index} onChange={setIndex} src="image.svg" label="Capture">
        <p>Légende</p>
      </Lightbox>
    </>
  );
}

describe('Lightbox', () => {
  it('Échap ferme la modale et rend le focus au bouton qui l’a ouverte', () => {
    render(<Harnais />);
    const ouvrir = screen.getByRole('button', { name: 'Ouvrir' });
    ouvrir.focus();
    fireEvent.click(ouvrir);

    const dialog = document.querySelector('dialog');
    expect(dialog).toHaveAttribute('open');
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    fireEvent.keyDown(dialog as HTMLDialogElement, { key: 'ArrowRight' });
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    fireEvent.keyDown(dialog as HTMLDialogElement, { key: 'Escape' });
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.queryByText('Légende')).not.toBeInTheDocument();
    expect(ouvrir).toHaveFocus();
  });
});
