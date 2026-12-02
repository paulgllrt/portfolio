// Affiche la taille du bundle principal (chargé sur toutes les pages) après `vite build`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = new URL('../dist/', import.meta.url).pathname;
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const ko = (octets) => `${(octets / 1024).toFixed(1)} ko`;
const taille = (fichier) => {
  const contenu = readFileSync(join(dist, 'assets', fichier));
  return { brut: contenu.length, gzip: gzipSync(contenu).length };
};

const principaux = [...html.matchAll(/assets\/([^"]+\.(?:js|css))"/g)].map((m) => m[1]);
const autres = readdirSync(join(dist, 'assets')).filter(
  (f) => /\.(js|css)$/.test(f) && !principaux.includes(f),
);

console.log('\nBundle principal (toutes les pages) :');
let total = 0;
for (const fichier of principaux) {
  const { brut, gzip } = taille(fichier);
  total += gzip;
  console.log(`  ${fichier.padEnd(32)} ${ko(brut).padStart(10)}   gzip ${ko(gzip).padStart(9)}`);
}
console.log(`  ${'total gzip'.padEnd(32)} ${''.padStart(10)}        ${ko(total).padStart(9)}`);

const lourds = autres
  .map((f) => ({ f, ...taille(f) }))
  .sort((a, b) => b.gzip - a.gzip)
  .slice(0, 3);
console.log('Plus gros chunks chargés à la demande :');
for (const { f, brut, gzip } of lourds) {
  console.log(`  ${f.padEnd(32)} ${ko(brut).padStart(10)}   gzip ${ko(gzip).padStart(9)}`);
}
console.log(`(${autres.length} chunks chargés à la demande)\n`);
