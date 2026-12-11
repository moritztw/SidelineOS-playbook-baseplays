import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const updateHashes = process.argv.includes('--update-hashes');

const FORMAT_SPECS = {
  '11-man tackle': { players: 11, maxAbsX: 26, slug: '11-man-tackle' },
  '9-man tackle': { players: 9, maxAbsX: 19.5, slug: '9-man-tackle' },
  '5v5 flag': { players: 5, maxAbsX: 14.5, slug: '5v5-flag' },
};

const VALID_SIDES = new Set(['offense', 'defense', 'special_teams']);
const ID_REGEX = /^[a-z0-9][a-z0-9-]{2,80}[a-z0-9]$/;
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const SHA256_REGEX = /^[a-f0-9]{64}$/;
const REQUIRED_PLAY_FRONTMATTER_KEYS = [
  'schema',
  'id',
  'name',
  'season',
  'side',
  'format',
  'formation',
  'playType',
  'ballHash',
  'tags',
];

function isSafeRelativePosixPath(relPath) {
  if (typeof relPath !== 'string' || relPath.length === 0) return false;
  if (relPath.startsWith('/') || relPath.includes('\\')) return false;
  const segments = relPath.split('/');
  return !segments.some((s) => s === '' || s === '.' || s === '..');
}

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function extractFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const raw = match[1];
  const keys = new Set();
  for (const line of raw.split(/\r?\n/)) {
    const keyMatch = line.match(/^([a-zA-Z0-9_-]+):/);
    if (keyMatch) keys.add(keyMatch[1]);
  }
  return { raw, keys };
}

function extractPlayDiagramJson(markdown) {
  const match = markdown.match(/```play-diagram\r?\n([\s\S]*?)\r?\n```/);
  if (!match) return { error: 'Fehlender ```play-diagram Codeblock' };
  try {
    return { data: JSON.parse(match[1]) };
  } catch (err) {
    return { error: `Ungültiges JSON in play-diagram: ${err.message}` };
  }
}

async function listFilesRecursive(dir, suffix, results = []) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await listFilesRecursive(full, suffix, results);
    } else if (entry.isFile() && entry.name.endsWith(suffix)) {
      results.push(path.relative(ROOT, full).split(path.sep).join('/'));
    }
  }
  return results;
}

const catalogPath = path.join(ROOT, 'catalog.json');
const catalogRaw = await fs.readFile(catalogPath, 'utf8');
const catalog = JSON.parse(catalogRaw);

let errors = 0;
let updated = false;

function reportError(message) {
  console.error(`FEHLER: ${message}`);
  errors++;
}

if (catalog.schemaVersion !== 1) {
  reportError('catalog.json: schemaVersion muss exakt 1 sein.');
}
if (typeof catalog.repository !== 'string' || !catalog.repository.includes('/')) {
  reportError('catalog.json: repository muss im Format "<owner>/<repo>" angegeben sein.');
}
if (!Array.isArray(catalog.formations)) {
  reportError('catalog.json: formations muss ein Array sein.');
}
if (!Array.isArray(catalog.plays)) {
  reportError('catalog.json: plays muss ein Array sein.');
}

const seenFormationIds = new Set();
const indexedFormationPaths = new Set();

for (const entry of catalog.formations ?? []) {
  if (!ID_REGEX.test(entry.id ?? '')) {
    reportError(`Formation-ID ungültig: "${entry.id}"`);
  } else if (seenFormationIds.has(entry.id)) {
    reportError(`Doppelte Formation-ID: "${entry.id}"`);
  } else {
    seenFormationIds.add(entry.id);
  }

  const spec = FORMAT_SPECS[entry.format];
  if (!spec) {
    reportError(`Ungültiges Format in Formation "${entry.id}": "${entry.format}"`);
    continue;
  }
  if (!VALID_SIDES.has(entry.side)) {
    reportError(`Ungültige Side in Formation "${entry.id}": "${entry.side}"`);
    continue;
  }
  if (!SEMVER_REGEX.test(entry.version ?? '')) {
    reportError(`Ungültige SemVer-Version in Formation "${entry.id}": "${entry.version}"`);
  }
  if (!isSafeRelativePosixPath(entry.path) || !entry.path.endsWith('.formation.json')) {
    reportError(`Ungültiger Pfad in Formation "${entry.id}": "${entry.path}"`);
    continue;
  }

  const expectedPrefix = `formations/${spec.slug}/${entry.side}/`;
  if (!entry.path.startsWith(expectedPrefix)) {
    reportError(
      `Pfad-Konvention verletzt für "${entry.id}": erwartet Präfix "${expectedPrefix}", erhalten "${entry.path}"`
    );
  }

  indexedFormationPaths.add(entry.path);
  const abs = path.join(ROOT, entry.path);
  let raw;
  try {
    raw = await fs.readFile(abs, 'utf8');
  } catch {
    reportError(`Formationsdatei fehlt auf Datenträger: ${entry.path}`);
    continue;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    reportError(`Ungültiges JSON in ${entry.path}: ${err.message}`);
    continue;
  }

  if (parsed.schema !== 'sidelineos-formation/v1') {
    reportError(`Ungültiges Formations-Schema in ${entry.path}: "${parsed.schema}"`);
  }
  if (parsed.id !== entry.id) {
    reportError(`ID-Abweichung zwischen catalog.json und ${entry.path}`);
  }
  if (parsed.format !== entry.format || parsed.side !== entry.side || parsed.name !== entry.name) {
    reportError(`Metadaten-Abweichung (format/side/name) zwischen catalog.json und ${entry.path}`);
  }
  if (!Array.isArray(parsed.players) || parsed.players.length !== spec.players) {
    reportError(
      `Falsche Spieleranzahl in ${entry.path}: erwartet ${spec.players}, erhalten ${parsed.players?.length ?? 'keine'}`
    );
  } else {
    parsed.players.forEach((tuple, index) => {
      if (
        !Array.isArray(tuple) ||
        tuple.length !== 3 ||
        typeof tuple[0] !== 'string' ||
        tuple[0].trim() === '' ||
        typeof tuple[1] !== 'number' ||
        typeof tuple[2] !== 'number' ||
        Number.isNaN(tuple[1]) ||
        Number.isNaN(tuple[2])
      ) {
        reportError(`Ungültiges Spieler-Tupel #${index} in ${entry.path}`);
        return;
      }
      const [, x, y] = tuple;
      if (Math.abs(x) > spec.maxAbsX) {
        reportError(
          `Spieler "${tuple[0]}" in ${entry.path} liegt außerhalb der Spielfeldbreite (x=${x}, erlaubt [-${spec.maxAbsX}, ${spec.maxAbsX}])`
        );
      }
      if (y < 0) {
        reportError(
          `Spieler "${tuple[0]}" in ${entry.path} hat negatives y=${y} (Formations-Tupel müssen y >= 0 verwenden)`
        );
      }
    });
  }

  const digest = sha256(raw);
  if (entry.sha256 !== digest) {
    if (updateHashes) {
      entry.sha256 = digest;
      updated = true;
    } else {
      reportError(`SHA-256 Abweichung in ${entry.path} (erwartet ${digest}, im Katalog ${entry.sha256})`);
    }
  } else if (!SHA256_REGEX.test(entry.sha256)) {
    reportError(`Ungültiges SHA-256 Format in Formation "${entry.id}"`);
  }
}

const seenPlayIds = new Set();
const indexedPlayPaths = new Set();

for (const entry of catalog.plays ?? []) {
  if (!ID_REGEX.test(entry.id ?? '')) {
    reportError(`Play-ID ungültig: "${entry.id}"`);
  } else if (seenPlayIds.has(entry.id)) {
    reportError(`Doppelte Play-ID: "${entry.id}"`);
  } else {
    seenPlayIds.add(entry.id);
  }

  const spec = FORMAT_SPECS[entry.format];
  if (!spec) {
    reportError(`Ungültiges Format in Play "${entry.id}": "${entry.format}"`);
    continue;
  }
  if (!VALID_SIDES.has(entry.side)) {
    reportError(`Ungültige Side in Play "${entry.id}": "${entry.side}"`);
    continue;
  }
  if (!SEMVER_REGEX.test(entry.version ?? '')) {
    reportError(`Ungültige SemVer-Version in Play "${entry.id}": "${entry.version}"`);
  }
  if (!isSafeRelativePosixPath(entry.path) || !entry.path.endsWith('.play.md')) {
    reportError(`Ungültiger Pfad in Play "${entry.id}": "${entry.path}"`);
    continue;
  }

  const expectedPrefix = `plays/${spec.slug}/${entry.side}/`;
  if (!entry.path.startsWith(expectedPrefix)) {
    reportError(
      `Pfad-Konvention verletzt für "${entry.id}": erwartet Präfix "${expectedPrefix}", erhalten "${entry.path}"`
    );
  }

  indexedPlayPaths.add(entry.path);
  const abs = path.join(ROOT, entry.path);
  let raw;
  try {
    raw = await fs.readFile(abs, 'utf8');
  } catch {
    reportError(`Play-Datei fehlt auf Datenträger: ${entry.path}`);
    continue;
  }

  const fm = extractFrontmatter(raw);
  if (!fm) {
    reportError(`Fehlendes YAML-Frontmatter in ${entry.path}`);
  } else {
    if (!raw.includes('schema: sidelineos-play/v1')) {
      reportError(`Ungültiges Play-Schema in ${entry.path} (erwartet "schema: sidelineos-play/v1")`);
    }
    for (const key of REQUIRED_PLAY_FRONTMATTER_KEYS) {
      if (!fm.keys.has(key)) {
        reportError(`Fehlendes Frontmatter-Feld "${key}" in ${entry.path}`);
      }
    }
  }

  if (!raw.includes('## Coaching Notes') || !raw.includes('## Assignments')) {
    reportError(`Fehlende Markdown-Abschnitte (## Coaching Notes / ## Assignments) in ${entry.path}`);
  }

  const diagramResult = extractPlayDiagramJson(raw);
  if (diagramResult.error) {
    reportError(`${diagramResult.error} in ${entry.path}`);
  } else {
    const diagram = diagramResult.data;
    if (diagram.format !== entry.format) {
      reportError(`Diagramm-Format weicht in ${entry.path} ab`);
    }
    if (diagram.primarySide !== entry.side) {
      reportError(`Diagramm primarySide weicht in ${entry.path} ab`);
    }
    if (!Array.isArray(diagram.players) || diagram.players.length < spec.players) {
      reportError(
        `Zu wenige Spieler im Diagramm von ${entry.path}: mindestens ${spec.players} erwartet`
      );
    } else {
      for (const p of diagram.players) {
        if (typeof p.x !== 'number' || Math.abs(p.x) > spec.maxAbsX) {
          reportError(
            `Diagramm-Spieler "${p.label ?? p.id}" in ${entry.path} außerhalb der Feldbreite (x=${p.x})`
          );
        }
      }
    }
  }

  const digest = sha256(raw);
  if (entry.sha256 !== digest) {
    if (updateHashes) {
      entry.sha256 = digest;
      updated = true;
    } else {
      reportError(`SHA-256 Abweichung in ${entry.path} (erwartet ${digest}, im Katalog ${entry.sha256})`);
    }
  } else if (!SHA256_REGEX.test(entry.sha256)) {
    reportError(`Ungültiges SHA-256 Format in Play "${entry.id}"`);
  }
}

const diskFormations = await listFilesRecursive(path.join(ROOT, 'formations'), '.formation.json');
for (const relPath of diskFormations) {
  if (!indexedFormationPaths.has(relPath)) {
    reportError(`Nicht indizierte Formationsdatei gefunden (fehlt in catalog.json): ${relPath}`);
  }
}

const diskPlays = await listFilesRecursive(path.join(ROOT, 'plays'), '.play.md');
for (const relPath of diskPlays) {
  if (!indexedPlayPaths.has(relPath)) {
    reportError(`Nicht indizierte Play-Datei gefunden (fehlt in catalog.json): ${relPath}`);
  }
}

if (updated) {
  catalog.generatedAt = new Date().toISOString();
  await fs.writeFile(catalogPath, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log('catalog.json SHA-256 Hashes aktualisiert.');
}

if (errors > 0) {
  console.error(`Validierung fehlgeschlagen mit ${errors} Fehler(n).`);
  process.exitCode = 1;
} else {
  console.log(
    `Katalog valide: ${catalog.formations.length} Formationen, ${catalog.plays.length} Plays.`
  );
}
