import { useCallback, useState } from 'react';
import type { Capture } from '../content';
import { assetUrl } from './assetUrl';
import { Lightbox } from './Lightbox';
import './Gallery.css';

/** Galerie de captures ; chaque image s'ouvre en grand dans une modale. */
export function Gallery({ captures }: { captures: Capture[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const onChange = useCallback((index: number | null) => setOpen(index), []);

  const current = open === null ? undefined : captures[open];

  if (captures.length === 0) return null;

  return (
    <>
      <ul className="gallery">
        {captures.map((capture, index) => (
          <li key={capture.src}>
            <figure className="gallery__figure">
              <button
                type="button"
                className="gallery__bouton"
                onClick={() => setOpen(index)}
                aria-label={`Agrandir : ${capture.legende}`}
              >
                <img src={assetUrl(capture.src)} alt="" loading="lazy" width={1600} height={1000} />
              </button>
              <figcaption className="gallery__legende">
                <span className="gallery__numero">Fig. {index + 1}</span> {capture.legende}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox
        total={captures.length}
        index={open}
        onChange={onChange}
        src={current ? assetUrl(current.src) : undefined}
        label={current?.legende ?? 'Capture'}
      >
        {current && <p className="gallery__legende-grande">{current.legende}</p>}
      </Lightbox>
    </>
  );
}
