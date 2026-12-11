export type FootballFormat = '11-man tackle' | '9-man tackle' | '5v5 flag';
export type FootballSide = 'offense' | 'defense' | 'special_teams';

export interface FormatSpec {
  format: FootballFormat;
  slug: '11-man-tackle' | '9-man-tackle' | '5v5-flag';
  label: string;
  players: number;
  fieldWidthYards: number;
  maxAbsX: number;
  fieldLengthYards: number;
  totalLengthYards: number;
  hashOffsetYards: number;
}

export const FORMAT_SPECS: Record<FootballFormat, FormatSpec> = {
  '11-man tackle': {
    format: '11-man tackle',
    slug: '11-man-tackle',
    label: '11-Man Tackle',
    players: 11,
    fieldWidthYards: 53.3,
    maxAbsX: 26,
    fieldLengthYards: 100,
    totalLengthYards: 120,
    hashOffsetYards: 6.67,
  },
  '9-man tackle': {
    format: '9-man tackle',
    slug: '9-man-tackle',
    label: '9-Man Tackle',
    players: 9,
    fieldWidthYards: 40,
    maxAbsX: 19.5,
    fieldLengthYards: 100,
    totalLengthYards: 120,
    hashOffsetYards: 5,
  },
  '5v5 flag': {
    format: '5v5 flag',
    slug: '5v5-flag',
    label: '5v5 Flag',
    players: 5,
    fieldWidthYards: 30,
    maxAbsX: 14.5,
    fieldLengthYards: 50,
    totalLengthYards: 70,
    hashOffsetYards: 3.5,
  },
};

export const FORMAT_LIST: FootballFormat[] = [
  '11-man tackle',
  '9-man tackle',
  '5v5 flag',
];

export const SIDE_LIST: { value: FootballSide; label: string }[] = [
  { value: 'offense', label: 'Offense' },
  { value: 'defense', label: 'Defense' },
  { value: 'special_teams', label: 'Special Teams' },
];

export interface CatalogFormationEntry {
  id: string;
  name: string;
  format: FootballFormat;
  side: FootballSide;
  version: string;
  descriptionDe: string;
  descriptionEn: string;
  tags: string[];
  path: string;
  sha256: string;
}

export interface CatalogPlayEntry {
  id: string;
  name: string;
  format: FootballFormat;
  side: FootballSide;
  formation: string;
  playType: string;
  version: string;
  descriptionDe: string;
  descriptionEn: string;
  tags: string[];
  path: string;
  sha256: string;
}

export interface CatalogIndex {
  schemaVersion: number;
  generatedAt: string;
  repository: string;
  formations: CatalogFormationEntry[];
  plays: CatalogPlayEntry[];
}

export type PlayerTuple = [label: string, x: number, y: number];

export interface FormationFile {
  schema: 'sidelineos-formation/v1';
  id: string;
  format: FootballFormat;
  side: FootballSide;
  name: string;
  players: PlayerTuple[];
}

export interface PlayRoute {
  kind: 'pass' | 'block' | 'zone' | 'motion' | string;
  name?: string;
  depthYards?: number;
  direction?: string;
  blockDirection?: string;
  centerX?: number;
  centerY?: number;
  zoneRadius?: number;
  zoneRadiusY?: number;
  points?: [number, number][];
}

export interface DiagramPlayer {
  id: string;
  label: string;
  assignmentKey?: string;
  side: FootballSide;
  x: number;
  y: number;
  route?: PlayRoute;
  preSnapMotion?: [number, number][];
}

export interface PlayDiagram {
  format: FootballFormat;
  primarySide: FootballSide;
  ballHash: 'left' | 'middle' | 'right' | string;
  losYardLine: number;
  fieldSpanYards: number;
  players: DiagramPlayer[];
}

export interface ParsedPlayFile {
  frontmatter: Record<string, string | string[]>;
  title: string;
  coachingNotes: string;
  assignments: { playerId: string; text: string }[];
  diagram: PlayDiagram | null;
  raw: string;
}

export interface RepoFileRecord {
  path: string;
  category: 'prerequisite' | 'formation' | 'play';
  role: string;
  content: string;
  bytes: number;
  sha256?: string;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  file: string;
  message: string;
}

export interface ValidationReport {
  valid: boolean;
  checkedAt: string;
  formationCount: number;
  playCount: number;
  prerequisiteCount: number;
  issues: ValidationIssue[];
}
