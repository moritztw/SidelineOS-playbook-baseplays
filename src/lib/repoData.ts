import catalogRaw from '../../catalog.json?raw';
import aiHandshakeRaw from '../../AI_HANDSHAKE.md?raw';
import readmeRaw from '../../README.md?raw';
import licenseRaw from '../../LICENSE?raw';
import thirdPartyRaw from '../../THIRD_PARTY_NOTICES.md?raw';
import validatorScriptRaw from '../../scripts/validate-catalog.mjs?raw';
import workflowYmlRaw from '../../.github/workflows/validate.yml?raw';
import {
  CatalogIndex,
  FORMAT_SPECS,
  FormationFile,
  ParsedPlayFile,
  PlayDiagram,
  RepoFileRecord,
  ValidationIssue,
  ValidationReport,
} from '../types/baseplays';

const formationGlob = import.meta.glob('../../formations/**/*.formation.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const playGlob = import.meta.glob('../../plays/**/*.play.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function normalizeGlobPath(globKey: string): string {
  return globKey.replace(/^(\.\.\/)+/, '');
}

const ID_REGEX = /^[a-z0-9][a-z0-9-]{2,80}[a-z0-9]$/;
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/;
const VALID_SIDES = new Set(['offense', 'defense', 'special_teams']);

export async function computeSha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function getCatalog(): CatalogIndex {
  return JSON.parse(catalogRaw) as CatalogIndex;
}

export function getFormationRawMap(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, raw] of Object.entries(formationGlob)) {
    result[normalizeGlobPath(key)] = raw;
  }
  return result;
}

export function getPlayRawMap(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, raw] of Object.entries(playGlob)) {
    result[normalizeGlobPath(key)] = raw;
  }
  return result;
}

export function parseFormationJson(raw: string): FormationFile | null {
  try {
    return JSON.parse(raw) as FormationFile;
  } catch {
    return null;
  }
}

export function parsePlayMarkdown(raw: string): ParsedPlayFile {
  const frontmatter: Record<string, string | string[]> = {};
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (fmMatch) {
    let currentListKey: string | null = null;
    for (const line of fmMatch[1].split(/\r?\n/)) {
      const listMatch = line.match(/^\s+-\s+(.*)$/);
      if (listMatch && currentListKey) {
        const arr = frontmatter[currentListKey];
        if (Array.isArray(arr)) {
          arr.push(listMatch[1].trim().replace(/^["']|["']$/g, ''));
        }
        continue;
      }
      const kvMatch = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
      if (kvMatch) {
        const [, key, val] = kvMatch;
        if (val.trim() === '') {
          frontmatter[key] = [];
          currentListKey = key;
        } else {
          frontmatter[key] = val.trim().replace(/^["']|["']$/g, '');
          currentListKey = null;
        }
      }
    }
  }

  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const notesMatch = raw.match(/## Coaching Notes\r?\n+([\s\S]*?)(?=\r?\n## |\r?\n```|$)/);
  const assignmentsMatch = raw.match(/## Assignments\r?\n+([\s\S]*?)(?=\r?\n## |\r?\n```|$)/);

  const assignments: { playerId: string; text: string }[] = [];
  if (assignmentsMatch) {
    for (const line of assignmentsMatch[1].split(/\r?\n/)) {
      const m = line.match(/^-\s+\*\*(.+?)\*\*:\s*(.+)$/);
      if (m) {
        assignments.push({ playerId: m[1].trim(), text: m[2].trim() });
      }
    }
  }

  let diagram: PlayDiagram | null = null;
  const diagramMatch = raw.match(/```play-diagram\r?\n([\s\S]*?)\r?\n```/);
  if (diagramMatch) {
    try {
      diagram = JSON.parse(diagramMatch[1]) as PlayDiagram;
    } catch {
      diagram = null;
    }
  }

  return {
    frontmatter,
    title: titleMatch?.[1]?.trim() ?? String(frontmatter.name ?? 'Unbenanntes Play'),
    coachingNotes: notesMatch?.[1]?.trim() ?? '',
    assignments,
    diagram,
    raw,
  };
}

export function getPrerequisiteFiles(): RepoFileRecord[] {
  const entries: { path: string; role: string; content: string }[] = [
    {
      path: '.github/workflows/validate.yml',
      role: 'Pflicht-CI: prüft Schema, Pfade, Spieleranzahl & SHA-256',
      content: workflowYmlRaw,
    },
    {
      path: 'AI_HANDSHAKE.md',
      role: 'Verbindlicher KI-Handshake & Gestaltungsleitfaden',
      content: aiHandshakeRaw,
    },
    {
      path: 'LICENSE',
      role: 'MIT-Lizenz (kompatibel mit obsidian-football-playbook)',
      content: licenseRaw,
    },
    {
      path: 'THIRD_PARTY_NOTICES.md',
      role: 'Drittanbieter-Nachweis für übernommene Grundformationen',
      content: thirdPartyRaw,
    },
    {
      path: 'README.md',
      role: 'Repository-Dokumentation & Nutzungsanleitung',
      content: readmeRaw,
    },
    {
      path: 'catalog.json',
      role: 'Katalog-Index (schemaVersion: 1)',
      content: catalogRaw,
    },
    {
      path: 'scripts/validate-catalog.mjs',
      role: 'Zero-Dependency-Prüfskript (--update-hashes)',
      content: validatorScriptRaw,
    },
  ];

  return entries.map((item) => ({
    ...item,
    category: 'prerequisite',
    bytes: byteLength(item.content),
  }));
}

export function getAllRepoFiles(): RepoFileRecord[] {
  const prereqs = getPrerequisiteFiles();
  const formations: RepoFileRecord[] = Object.entries(getFormationRawMap())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, content]) => ({
      path,
      category: 'formation',
      role: 'Formationsdatei (sidelineos-formation/v1)',
      content,
      bytes: byteLength(content),
    }));

  const plays: RepoFileRecord[] = Object.entries(getPlayRawMap())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, content]) => ({
      path,
      category: 'play',
      role: 'Base-Play (sidelineos-play/v1)',
      content,
      bytes: byteLength(content),
    }));

  return [...prereqs, ...formations, ...plays];
}

export async function runBrowserCatalogValidation(): Promise<ValidationReport> {
  const issues: ValidationIssue[] = [];
  const catalog = getCatalog();
  const formationMap = getFormationRawMap();
  const playMap = getPlayRawMap();
  const prereqs = getPrerequisiteFiles();

  if (catalog.schemaVersion !== 1) {
    issues.push({
      severity: 'error',
      file: 'catalog.json',
      message: `schemaVersion muss 1 sein (gefunden: ${String(catalog.schemaVersion)}).`,
    });
  }

  const seenFormationIds = new Set<string>();
  const indexedFormationPaths = new Set<string>();

  for (const entry of catalog.formations ?? []) {
    if (!ID_REGEX.test(entry.id)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Ungültige Formation-ID "${entry.id}".`,
      });
    } else if (seenFormationIds.has(entry.id)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Doppelte Formation-ID "${entry.id}".`,
      });
    } else {
      seenFormationIds.add(entry.id);
    }

    const spec = FORMAT_SPECS[entry.format];
    if (!spec || !VALID_SIDES.has(entry.side)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Ungültiges Format oder Side (${entry.format} / ${entry.side}).`,
      });
      continue;
    }

    if (!SEMVER_REGEX.test(entry.version)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Ungültige SemVer-Version "${entry.version}".`,
      });
    }

    indexedFormationPaths.add(entry.path);
    const raw = formationMap[entry.path];
    if (!raw) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: 'Referenzierte Formationsdatei existiert nicht im Repository.',
      });
      continue;
    }

    const parsed = parseFormationJson(raw);
    if (!parsed || parsed.schema !== 'sidelineos-formation/v1') {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: 'Ungültiges JSON oder Schema (erwartet sidelineos-formation/v1).',
      });
    } else {
      if (!Array.isArray(parsed.players) || parsed.players.length !== spec.players) {
        issues.push({
          severity: 'error',
          file: entry.path,
          message: `Falsche Spieleranzahl: erwartet ${spec.players}, erhalten ${parsed.players?.length ?? 0}.`,
        });
      } else {
        for (const [label, x, y] of parsed.players) {
          if (Math.abs(x) > spec.maxAbsX) {
            issues.push({
              severity: 'error',
              file: entry.path,
              message: `Spieler "${label}" außerhalb der Feldbreite (x=${x}, max ±${spec.maxAbsX}).`,
            });
          }
          if (y < 0) {
            issues.push({
              severity: 'error',
              file: entry.path,
              message: `Spieler "${label}" hat negatives y=${y} (Formationen nutzen y >= 0).`,
            });
          }
        }
      }
    }

    const digest = await computeSha256Hex(raw);
    if (entry.sha256 !== digest) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `SHA-256 Abweichung (erwartet ${digest.slice(0, 12)}…, im Katalog ${entry.sha256.slice(0, 12)}…).`,
      });
    }
  }

  const seenPlayIds = new Set<string>();
  const indexedPlayPaths = new Set<string>();

  for (const entry of catalog.plays ?? []) {
    if (!ID_REGEX.test(entry.id)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Ungültige Play-ID "${entry.id}".`,
      });
    } else if (seenPlayIds.has(entry.id)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Doppelte Play-ID "${entry.id}".`,
      });
    } else {
      seenPlayIds.add(entry.id);
    }

    const spec = FORMAT_SPECS[entry.format];
    if (!spec || !VALID_SIDES.has(entry.side)) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `Ungültiges Format oder Side (${entry.format} / ${entry.side}).`,
      });
      continue;
    }

    indexedPlayPaths.add(entry.path);
    const raw = playMap[entry.path];
    if (!raw) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: 'Referenzierte Play-Datei existiert nicht im Repository.',
      });
      continue;
    }

    if (!raw.includes('schema: sidelineos-play/v1') || !raw.includes('```play-diagram')) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: 'Fehlendes sidelineos-play/v1 Frontmatter oder play-diagram Block.',
      });
    }

    const digest = await computeSha256Hex(raw);
    if (entry.sha256 !== digest) {
      issues.push({
        severity: 'error',
        file: entry.path,
        message: `SHA-256 Abweichung (erwartet ${digest.slice(0, 12)}…).`,
      });
    }
  }

  for (const diskPath of Object.keys(formationMap)) {
    if (!indexedFormationPaths.has(diskPath)) {
      issues.push({
        severity: 'error',
        file: diskPath,
        message: 'Formationsdatei liegt im Repo, fehlt aber in catalog.json.',
      });
    }
  }

  for (const diskPath of Object.keys(playMap)) {
    if (!indexedPlayPaths.has(diskPath)) {
      issues.push({
        severity: 'error',
        file: diskPath,
        message: 'Play-Datei liegt im Repo, fehlt aber in catalog.json.',
      });
    }
  }

  return {
    valid: issues.filter((i) => i.severity === 'error').length === 0,
    checkedAt: new Date().toISOString(),
    formationCount: catalog.formations.length,
    playCount: catalog.plays.length,
    prerequisiteCount: prereqs.length,
    issues,
  };
}
