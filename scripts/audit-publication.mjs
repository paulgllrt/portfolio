// Vérifications automatiques avant publication : `npm run audit:publication`.
// Sort avec le code 1 si une donnée personnelle, un secret ou une métadonnée sensible est trouvé.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const run = (cmd, args) =>
  execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const git = (...args) => run('git', args);

const PHONE = String.raw`(\+33|\b0[1-9]([ .-]?[0-9]{2}){4}\b)`;
const LOCAL_PATH = String.raw`(/Users/[A-Za-z]|/home/[a-z]|C:\\Users\\)`;
const INTERNAL = String.raw`(vsct|socrate\.|connect-tech|@sncf\.|[a-z]+\.sncf\.(fr|com)|gitlab\.[a-z.]*sncf)`;
const SECRET = String.raw`(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{20,}|glpat-[A-Za-z0-9_-]{20}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|token|passwd|password)[\"']?\s*[:=]\s*[\"'][^\"']{8,}[\"'])`;
const EMAIL = String.raw`[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}`;

// Fichiers qui décrivent ces motifs sans les contenir réellement.
const EXCLUS = [
  ':!package-lock.json',
  ':!scripts/audit-publication.mjs',
  ':!docs/audit-securite.md',
];
const problems = [];
const report = (categorie, details) => problems.push({ categorie, details });

function grepTracked(categorie, pattern, filtre = () => true) {
  const result = spawnSync('git', ['grep', '-nIiE', pattern, '--', '.', ...EXCLUS], {
    encoding: 'utf8',
  });
  const lignes = result.stdout.split('\n').filter(Boolean).filter(filtre);
  if (lignes.length) report(categorie, lignes);
}

const site = JSON.parse(readFileSync('src/content/site.json', 'utf8'));
const emailsAutorises = new Set([String(site.email).toLowerCase()]);

grepTracked('Téléphone', PHONE);
grepTracked('Chemin local', LOCAL_PATH);
grepTracked('Hôte ou adresse interne', INTERNAL);
grepTracked('Secret ou jeton', SECRET);
grepTracked('E-mail autre que site.json', EMAIL, (ligne) => {
  const trouves = ligne.match(new RegExp(EMAIL, 'g')) ?? [];
  return trouves.some((e) => !emailsAutorises.has(e.toLowerCase()) && !/@exemple\./i.test(e));
});

const suivisEnv = git('ls-files', '.env*')
  .split('\n')
  .filter((f) => f && f !== '.env.example');
if (suivisEnv.length) report('Fichier .env suivi', suivisEnv);

// Historique de la branche courante : contenu des diffs, noms de fichiers, auteurs.
const diffs = git('log', '-p', '--no-color', '--format=', '--', '.', ...EXCLUS)
  .split('\n')
  .filter((ligne) => /^[+-][^+-]/.test(ligne));
// Les chemins SVG (données numériques denses) produisent de faux positifs pour les numéros.
const historique = (motif) =>
  diffs.filter((ligne) => new RegExp(motif, 'i').test(ligne) && !/<svg|\bd="/.test(ligne));
for (const [categorie, motif] of [
  ['Historique : téléphone', PHONE],
  ['Historique : chemin local', LOCAL_PATH],
  ['Historique : secret', SECRET],
]) {
  const lignes = historique(motif).map((l) => l.slice(0, 120));
  if (lignes.length) report(categorie, lignes.slice(0, 10));
}
const fichiersInterdits = git('log', '--name-only', '--format=')
  .split('\n')
  .filter((f) =>
    /^(CV|real|\.backup|30DMC_2026_archive)\/|^cv-paul-goullencourt\.pdf$|^J6_/.test(f),
  );
if (fichiersInterdits.length) {
  report('Historique : fichiers privés', [...new Set(fichiersInterdits)].slice(0, 10));
}
const auteurs = [
  ...new Set(git('log', '--format=%an <%ae>%n%cn <%ce>').split('\n').filter(Boolean)),
];
const auteursInternes = auteurs.filter((a) => new RegExp(INTERNAL, 'i').test(a));
if (auteursInternes.length)
  report('Historique : adresse e-mail interne des auteurs', auteursInternes);

// Métadonnées des fichiers de public/ (images, vidéo, PDF).
const MD_SENSIBLES =
  /^(EXIF|GPS|IPTC|Photoshop|JUMBF|CBOR|Jpeg2000|ICC_Profile|XMP-(?!cc)\w+|MakerNotes):|:(Make|Model|Software|Artist|Author|Creator|Producer|Copyright|Encoder|Comment|OriginalFileName|DateTimeOriginal|GPS\w+)$/;
const exif = spawnSync('exiftool', ['-r', '-json', '-G1', '-a', '-s', 'public'], {
  encoding: 'utf8',
  maxBuffer: 256 * 1024 * 1024,
});
if (exif.error) {
  report('Métadonnées', ['exiftool introuvable : brew install exiftool']);
} else {
  const sensibles = [];
  for (const fichier of JSON.parse(exif.stdout)) {
    const tags = Object.keys(fichier).filter((k) => MD_SENSIBLES.test(k));
    if (tags.length) sensibles.push(`${fichier.SourceFile} : ${tags.slice(0, 4).join(', ')}`);
  }
  if (sensibles.length) report('Métadonnées sensibles dans public/', sensibles);
}

// CV : pas de téléphone dans le texte, pas de contenu actif ni d'annotation.
const cv = readFileSync('public/cv.pdf').toString('latin1');
const actifs = ['/Annots', '/URI', '/JS', '/JavaScript', '/OpenAction', '/Launch', '/EmbeddedFile'];
const trouves = actifs.filter((m) => cv.includes(m));
if (trouves.length) report('cv.pdf : contenu actif ou annotations', trouves);
const texte = spawnSync('pdftotext', ['public/cv.pdf', '-'], { encoding: 'utf8' });
if (!texte.error && new RegExp(PHONE).test(texte.stdout))
  report('cv.pdf : téléphone dans le texte', []);

if (problems.length === 0) {
  console.log('audit:publication : rien à signaler.');
} else {
  for (const { categorie, details } of problems) {
    console.error(`\n✗ ${categorie}`);
    for (const detail of details) console.error(`  ${detail}`);
  }
  console.error(`\naudit:publication : ${problems.length} catégorie(s) en échec.`);
  process.exit(1);
}
