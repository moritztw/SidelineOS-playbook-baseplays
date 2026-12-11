import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, AlertCircle, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  FORMAT_LIST,
  FORMAT_SPECS,
  FootballFormat,
  FootballSide,
  FormationFile,
  SIDE_LIST,
} from '../types/baseplays';
import { computeSha256Hex } from '../lib/repoData';
import { FootballFieldSvg } from './FootballFieldSvg';

const SANDBOX_TEMPLATES: Record<FootballFormat, Record<FootballSide, FormationFile>> = {
  '11-man tackle': {
    offense: {
      schema: 'sidelineos-formation/v1',
      id: '11-man-tackle-offense-shotgun-trips-right',
      format: '11-man tackle',
      side: 'offense',
      name: 'Shotgun Trips Right',
      players: [
        ['LT', -2.6, 0.6],
        ['LG', -1.3, 0.6],
        ['C', 0, 0.6],
        ['RG', 1.3, 0.6],
        ['RT', 2.6, 0.6],
        ['X', -20, 0.6],
        ['Y', 9, 1.5],
        ['H', 14, 1.5],
        ['Z', 20, 0.6],
        ['QB', 0, 5],
        ['RB', -1.5, 5],
      ],
    },
    defense: {
      schema: 'sidelineos-formation/v1',
      id: '11-man-tackle-defense-4-3-base',
      format: '11-man tackle',
      side: 'defense',
      name: '4-3 Base (Vorlage)',
      players: [
        ['DE', -3.5, 0.8],
        ['DT', -1.2, 0.8],
        ['NT', 1.2, 0.8],
        ['DE', 3.5, 0.8],
        ['W', -4.5, 4.5],
        ['M', 0, 4.5],
        ['S', 4.5, 4.5],
        ['CB', -18, 5],
        ['CB', 18, 5],
        ['FS', -3, 12],
        ['SS', 5, 10],
      ],
    },
    special_teams: {
      schema: 'sidelineos-formation/v1',
      id: '11-man-tackle-special-teams-kickoff-template',
      format: '11-man tackle',
      side: 'special_teams',
      name: 'Kickoff (Vorlage)',
      players: [
        ['L5', -22, 1],
        ['L4', -17, 1],
        ['L3', -12, 1],
        ['L2', -7, 1],
        ['L1', -3, 1],
        ['K', 0, 5],
        ['R1', 3, 1],
        ['R2', 7, 1],
        ['R3', 12, 1],
        ['R4', 17, 1],
        ['R5', 22, 1],
      ],
    },
  },
  '9-man tackle': {
    offense: {
      schema: 'sidelineos-formation/v1',
      id: '9-man-tackle-offense-spread-template',
      format: '9-man tackle',
      side: 'offense',
      name: '9-Man Spread (Vorlage)',
      players: [
        ['LT', -1.5, 0.6],
        ['C', 0, 0.6],
        ['RT', 1.5, 0.6],
        ['X', -15, 0.6],
        ['Y', -7, 1.5],
        ['H', 7, 1.5],
        ['Z', 15, 0.6],
        ['QB', 0, 5],
        ['RB', -1.5, 5],
      ],
    },
    defense: {
      schema: 'sidelineos-formation/v1',
      id: '9-man-tackle-defense-3-3-template',
      format: '9-man tackle',
      side: 'defense',
      name: '9-Man 3-3 (Vorlage)',
      players: [
        ['E', -3, 0.8],
        ['N', 0, 0.8],
        ['E', 3, 0.8],
        ['W', -5, 4.5],
        ['M', 0, 4.5],
        ['S', 5, 4.5],
        ['CB', -14, 5],
        ['CB', 14, 5],
        ['FS', 0, 12],
      ],
    },
    special_teams: {
      schema: 'sidelineos-formation/v1',
      id: '9-man-tackle-special-teams-kickoff-template',
      format: '9-man tackle',
      side: 'special_teams',
      name: '9-Man Kickoff (Vorlage)',
      players: [
        ['L4', -16, 1],
        ['L3', -12, 1],
        ['L2', -7, 1],
        ['L1', -3, 1],
        ['K', 0, 5],
        ['R1', 3, 1],
        ['R2', 7, 1],
        ['R3', 12, 1],
        ['R4', 16, 1],
      ],
    },
  },
  '5v5 flag': {
    offense: {
      schema: 'sidelineos-formation/v1',
      id: '5v5-flag-offense-spread-template',
      format: '5v5 flag',
      side: 'offense',
      name: '5v5 Spread (Vorlage)',
      players: [
        ['C', 0, 0.6],
        ['QB', 0, 5],
        ['X', -12, 0.6],
        ['Y', 6, 1.5],
        ['Z', 12, 0.6],
      ],
    },
    defense: {
      schema: 'sidelineos-formation/v1',
      id: '5v5-flag-defense-1-2-2-template',
      format: '5v5 flag',
      side: 'defense',
      name: '5v5 Zone 1-2-2 (Vorlage)',
      players: [
        ['R', 0, 7],
        ['LB', -5, 5],
        ['LB', 5, 5],
        ['S', -7, 12],
        ['S', 7, 12],
      ],
    },
    special_teams: {
      schema: 'sidelineos-formation/v1',
      id: '5v5-flag-special-teams-kickoff-template',
      format: '5v5 flag',
      side: 'special_teams',
      name: '5v5 Kickoff (Vorlage)',
      players: [
        ['L2', -10, 1],
        ['L1', -4, 1],
        ['K', 0, 4],
        ['R1', 4, 1],
        ['R2', 10, 1],
      ],
    },
  },
};

const ID_REGEX = /^[a-z0-9][a-z0-9-]{2,80}[a-z0-9]$/;

export const SandboxView: React.FC = () => {
  const [format, setFormat] = useState<FootballFormat>('11-man tackle');
  const [side, setSide] = useState<FootballSide>('offense');
  const [jsonText, setJsonText] = useState<string>(
    () => JSON.stringify(SANDBOX_TEMPLATES['11-man tackle'].offense, null, 2) + '\n'
  );
  const [sha256, setSha256] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadTemplate = (nextFormat: FootballFormat, nextSide: FootballSide) => {
    setFormat(nextFormat);
    setSide(nextSide);
    setJsonText(JSON.stringify(SANDBOX_TEMPLATES[nextFormat][nextSide], null, 2) + '\n');
  };

  useEffect(() => {
    let active = true;
    computeSha256Hex(jsonText).then((hash) => {
      if (active) setSha256(hash);
    });
    return () => {
      active = false;
    };
  }, [jsonText]);

  const analysis = useMemo(() => {
    const errors: string[] = [];
    let parsed: FormationFile | null = null;
    try {
      parsed = JSON.parse(jsonText) as FormationFile;
    } catch (err) {
      return {
        parsed: null,
        errors: [`JSON-Syntaxfehler: ${(err as Error).message}`],
      };
    }

    if (parsed.schema !== 'sidelineos-formation/v1') {
      errors.push('Feld "schema" muss exakt "sidelineos-formation/v1" sein.');
    }
    if (!ID_REGEX.test(parsed.id ?? '')) {
      errors.push('Feld "id" verstößt gegen ^[a-z0-9][a-z0-9-]{2,80}[a-z0-9]$.');
    }
    const spec = FORMAT_SPECS[parsed.format];
    if (!spec) {
      errors.push('Feld "format" muss "11-man tackle", "9-man tackle" oder "5v5 flag" sein.');
    } else {
      if (!Array.isArray(parsed.players) || parsed.players.length !== spec.players) {
        errors.push(
          `Falsche Spieleranzahl: erwartet ${spec.players} für ${parsed.format}, erhalten ${parsed.players?.length ?? 0}.`
        );
      } else {
        parsed.players.forEach((tuple, idx) => {
          if (
            !Array.isArray(tuple) ||
            tuple.length !== 3 ||
            typeof tuple[0] !== 'string' ||
            typeof tuple[1] !== 'number' ||
            typeof tuple[2] !== 'number'
          ) {
            errors.push(`Spieler-Tupel #${idx + 1} muss [label, x, y] sein.`);
            return;
          }
          const [label, x, y] = tuple;
          if (Math.abs(x) > spec.maxAbsX) {
            errors.push(
              `Spieler "${label}": x=${x} liegt außerhalb [-${spec.maxAbsX}, ${spec.maxAbsX}].`
            );
          }
          if (y < 0) {
            errors.push(`Spieler "${label}": y=${y} muss bei Formationen >= 0 sein.`);
          }
        });
      }
    }

    return { parsed, errors };
  }, [jsonText]);

  const activeFormat = analysis.parsed?.format && FORMAT_SPECS[analysis.parsed.format]
    ? analysis.parsed.format
    : format;
  const activeSide: FootballSide =
    analysis.parsed?.side === 'offense' ||
    analysis.parsed?.side === 'defense' ||
    analysis.parsed?.side === 'special_teams'
      ? analysis.parsed.side
      : side;

  const generatedCatalogSnippet = useMemo(() => {
    if (!analysis.parsed) return '';
    const fmtSlug = FORMAT_SPECS[activeFormat].slug;
    const fileSlug = analysis.parsed.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return JSON.stringify(
      {
        id: analysis.parsed.id,
        name: analysis.parsed.name,
        format: activeFormat,
        side: activeSide,
        version: '1.0.0',
        descriptionDe: `${FORMAT_SPECS[activeFormat].label} · ${analysis.parsed.name}`,
        descriptionEn: `${FORMAT_SPECS[activeFormat].label} · ${analysis.parsed.name}`,
        tags: [fmtSlug, activeSide],
        path: `formations/${fmtSlug}/${activeSide}/${fileSlug || 'formation'}.formation.json`,
        sha256,
      },
      null,
      2
    );
  }, [analysis.parsed, activeFormat, activeSide, sha256]);

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Spielfeld- & Schema-Sandbox
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Teste neue <span className="font-mono text-xs">.formation.json</span>-Koordinaten
            gegen den Vertrag aus <span className="font-mono text-xs">AI_HANDSHAKE.md</span> —
            diese Vorschau verändert <span className="font-mono text-xs">catalog.json</span> nicht.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FORMAT_LIST.map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => loadTemplate(fmt, side)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  format === fmt
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {FORMAT_SPECS[fmt].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {SIDE_LIST.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => loadTemplate(format, s.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  side === s.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4">
          <FootballFieldSvg
            format={activeFormat}
            side={activeSide}
            formation={analysis.parsed}
            caption="Interaktive Sandbox-Vorschau"
          />

          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Schema-Validierung (Live)
              </h3>
              <div className="flex items-center gap-1.5 text-xs font-medium">
                {analysis.errors.length === 0 ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-700">Schema valide</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-red-700 tabular-nums">
                      {analysis.errors.length} Fehler
                    </span>
                  </>
                )}
              </div>
            </div>

            {analysis.errors.length === 0 ? (
              <p className="text-xs text-slate-600">
                Alle Regeln erfüllt: Schema <span className="font-mono">sidelineos-formation/v1</span>,
                exakte Spieleranzahl ({FORMAT_SPECS[activeFormat].players}), gültige X/Y-Grenzen und
                valide ID.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-red-700">
                {analysis.errors.map((err, idx) => (
                  <li key={idx} className="font-mono">
                    • {err}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50/70">
              <span className="text-xs font-medium text-slate-700 font-mono">
                *.formation.json (Vorlage)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadTemplate(format, side)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 rounded hover:bg-slate-200/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Zurücksetzen
                </button>
                <button
                  type="button"
                  onClick={() => copyText('formation', jsonText)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 rounded hover:bg-slate-200/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'formation' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Kopiert
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Kopieren
                    </>
                  )}
                </button>
              </div>
            </div>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              spellCheck={false}
              rows={17}
              aria-label="Formations-JSON bearbeiten"
              className="w-full p-4 font-mono text-xs leading-relaxed text-slate-900 bg-white focus:outline-none resize-y"
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50/70">
              <span className="text-xs font-medium text-slate-700 font-mono">
                Passender catalog.json-Eintrag (inkl. SHA-256)
              </span>
              <button
                type="button"
                disabled={!generatedCatalogSnippet}
                onClick={() => copyText('catalog', generatedCatalogSnippet)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 rounded hover:bg-slate-200/60 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedKey === 'catalog' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Kopiert
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Kopieren
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 font-mono text-[11px] leading-relaxed text-slate-700 overflow-x-auto bg-slate-50/40">
              {generatedCatalogSnippet || '// Gültiges JSON eingeben, um Katalog-Eintrag zu erzeugen'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
