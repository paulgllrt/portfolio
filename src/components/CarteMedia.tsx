import { useEffect, useRef, useState } from 'react';
import type { Carte } from '../content';
import { prefersReducedMotion } from '../map/colors';
import { assetUrl } from './assetUrl';
import { Carrousel } from './Carrousel';
import './CarteMedia.css';

interface CarteMediaProps {
  carte: Carte;
  imageClassName?: string;
}

/** Visuel d'une carte en grand : vidéo si la carte en a une, sinon image(s). */
export function CarteMedia({ carte, imageClassName }: CarteMediaProps) {
  if (!carte.video) {
    return (
      <Carrousel
        titre={carte.titre}
        images={carte.images ?? [carte.image]}
        imageClassName={imageClassName}
      />
    );
  }
  return <CarteVideo video={carte.video} poster={carte.image} titre={carte.titre} />;
}

function CarteVideo({ video, poster, titre }: { video: string; poster: string; titre: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [auto] = useState(() => !prefersReducedMotion());
  const [lecture, setLecture] = useState(auto);

  // Proportion de l'affiche : le cadre a sa hauteur avant que la vidéo ait chargé ses métadonnées.
  const [ratio, setRatio] = useState<number | null>(null);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setRatio(image.naturalWidth / image.naturalHeight);
    image.src = assetUrl(poster);
  }, [poster]);

  const basculer = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) void el.play()?.catch(() => setLecture(false));
    else el.pause();
  };

  return (
    <div className="carte-video">
      <video
        ref={ref}
        className="carte-video__media"
        muted
        loop
        playsInline
        autoPlay={auto}
        preload="metadata"
        poster={assetUrl(poster)}
        aria-label={titre}
        style={ratio ? { aspectRatio: ratio } : undefined}
        onPlay={() => setLecture(true)}
        onPause={() => setLecture(false)}
      >
        <source src={assetUrl(video)} type="video/mp4" />
      </video>
      <button type="button" className="carte-video__bouton" onClick={basculer}>
        {lecture ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}
      </button>
    </div>
  );
}
