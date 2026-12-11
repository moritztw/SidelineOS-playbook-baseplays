import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  FileCode2,
  FolderGit2,
  LayoutGrid,
  Menu,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  FORMAT_LIST,
  FORMAT_SPECS,
  FootballFormat,
  FootballSide,
  SIDE_LIST,
  ValidationReport,
} from './types/baseplays';
import {
  getAllRepoFiles,
  getCatalog,
  getFormationRawMap,
  getPlayRawMap,
  getPrerequisiteFiles,
  parseFormationJson,
  parsePlayMarkdown,
  runBrowserCatalogValidation,
} from './lib/repoData';
import { FootballFieldSvg } from './components/FootballFieldSvg';
import { SandboxView } from './components/SandboxView';
import { FilesView } from './components/FilesView';

type NavSection = 'overview' | 'formations' | 'plays' | 'sandbox' | 'files';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Übersicht', icon: LayoutGrid },
  { id: 'formations', label: 'Formationen', icon: FolderGit2 },
  { id: 'plays', label: 'Base-Plays', icon: BookOpen },
  { id: 'sandbox', label: 'Spielfeld-Sandbox', icon: Compass },
  { id: 'files', label: 'Dateien & Schema', icon: FileCode2 },
];

const RAW_CATALOG_URL =
  'https://raw.githubusercontent.com/moritztw/sidelineos-playbook-baseplays/main/catalog.json';

export default function App() {
  const [section, setSection] = useState<NavSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [formatFilter, setFormatFilter] = useState<FootballFormat | 'all'>('all');
  const [sideFilter, setSideFilter] = useState<FootballSide | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedFormationId, setSelectedFormationId] = useState<string | null>(null);
  const [selectedPlayId, setSelectedPlayId] = useState<string | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string>('catalog.json');
  const [showRawDetail, setShowRawDetail] = useState(false);

  const [validation, setValidation] = useState<ValidationReport | null>(null);
  const [validating, setValidating] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const catalog = useMemo(() => getCatalog(), []);
  const prerequisiteFiles = useMemo(() => getPrerequisiteFiles(), []);
  const allRepoFiles = useMemo(() => getAllRepoFiles(), []);
  const formationRawMap = useMemo(() => getFormationRawMap(), []);
  const playRawMap = useMemo(() => getPlayRawMap(), []);

  const triggerValidation = async () => {
    setValidating(true);
    try {
      const report = await runBrowserCatalogValidation();
      setValidation(report);
    } finally {
      setValidating(false);
    }
  };

  useEffect(() => {
    triggerValidation();
  }, []);

  const filteredFormations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.formations.filter((f) => {
      if (formatFilter !== 'all' && f.format !== formatFilter) return false;
      if (sideFilter !== 'all' && f.side !== sideFilter) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.descriptionDe.toLowerCase().includes(q) ||
        f.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [catalog.formations, formatFilter, sideFilter, searchQuery]);

  const filteredPlays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.plays.filter((p) => {
      if (formatFilter !== 'all' && p.format !== formatFilter) return false;
      if (sideFilter !== 'all' && p.side !== sideFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.formation.toLowerCase().includes(q) ||
        p.descriptionDe.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [catalog.plays, formatFilter, sideFilter, searchQuery]);

  const activeFormationEntry =
    filteredFormations.find((f) => f.id === selectedFormationId) ?? filteredFormations[0] ?? null;
  const activeFormationParsed = activeFormationEntry
    ? parseFormationJson(formationRawMap[activeFormationEntry.path] ?? '')
    : null;

  const activePlayEntry =
    filteredPlays.find((p) => p.id === selectedPlayId) ?? filteredPlays[0] ?? null;
  const activePlayParsed = activePlayEntry
    ? parsePlayMarkdown(playRawMap[activePlayEntry.path] ?? '')
    : null;

  const openFile = (path: string) => {
    setSelectedFilePath(path);
    setSection('files');
  };

  const jumpToMatrixCell = (fmt: FootballFormat, side: FootballSide, target: 'formations' | 'plays') => {
    setFormatFilter(fmt);
    setSideFilter(side);
    setSearchQuery('');
    setSection(target);
  };

  const copyCatalogUrl = () => {
    navigator.clipboard.writeText(RAW_CATALOG_URL);
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1600);
  };

  const sectionTitle = NAV_ITEMS.find((n) => n.id === section)?.label ?? 'Übersicht';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-14 px-5 flex items-center border-b border-slate-200">
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
            SidelineOS Baseplays
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Hauptnavigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            const count =
              item.id === 'formations'
                ? catalog.formations.length
                : item.id === 'plays'
                  ? catalog.plays.length
                  : item.id === 'files'
                    ? allRepoFiles.length
                    : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {count !== null ? (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
          <div className="font-medium text-slate-700">Katalog-Vertrag</div>
          <div className="font-mono tabular-nums text-[11px] text-slate-500">
            schemaVersion: {catalog.schemaVersion}
          </div>
          <div className="font-mono text-[11px] text-slate-500 truncate">
            {catalog.repository}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="font-display font-bold text-base text-slate-900 whitespace-nowrap">
                SidelineOS Baseplays
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Menü schließen"
                className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                      active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (Strict 1-row contract: Breadcrumb + 1 Primary Action) */}
        <header className="h-14 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-8 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Navigation öffnen"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                moritztw / sidelineos-playbook-baseplays
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{sectionTitle}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerValidation}
            disabled={validating}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            {validating ? 'Prüfe…' : 'Katalog prüfen'}
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1280px] w-full mx-auto">
          {section === 'overview' ? (
            <div className="space-y-8">
              {/* Hero Summary */}
              <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 [text-wrap:balance]">
                    Repository-Voraussetzungen sind eingerichtet
                  </h1>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Die vollständige Grundstruktur für{' '}
                    <span className="font-mono text-xs text-slate-800">
                      sidelineos-playbook-baseplays
                    </span>{' '}
                    inklusive Pflicht-CI, Zero-Dependency-Validator, MIT-Lizenz, Attribution und
                    aller 18 Zielverzeichnisse ist bereit. Formationen und Base-Plays können nun
                    Schritt für Schritt ergänzt werden.
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600">
                  {validation?.valid ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-medium text-emerald-700">Katalog valide</span>
                    </>
                  ) : validation ? (
                    <>
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span className="font-medium text-red-700 tabular-nums">
                        {validation.issues.length} Validierungsfehler
                      </span>
                    </>
                  ) : null}
                </div>
              </section>

              {/* 4-Column Metric Strip */}
              <section className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="p-5">
                  <div className="text-xs text-slate-500">Pflichtdateien</div>
                  <div className="text-2xl font-display font-semibold text-slate-900 mt-1 tabular-nums">
                    {prerequisiteFiles.length} / 7
                  </div>
                  <div className="text-xs text-emerald-700 mt-1">Vollständig angelegt</div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">Zielverzeichnisse</div>
                  <div className="text-2xl font-display font-semibold text-slate-900 mt-1 tabular-nums">
                    18 / 18
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    3 Formate · 3 Seiten · 2 Typen
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">Formationen im Katalog</div>
                  <div className="text-2xl font-display font-semibold text-slate-900 mt-1 tabular-nums">
                    {catalog.formations.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {catalog.formations.length === 0
                      ? 'Bereit für schrittweisen Aufbau'
                      : 'sidelineos-formation/v1'}
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs text-slate-500">Base-Plays im Katalog</div>
                  <div className="text-2xl font-display font-semibold text-slate-900 mt-1 tabular-nums">
                    {catalog.plays.length}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {catalog.plays.length === 0
                      ? 'Bereit für schrittweisen Aufbau'
                      : 'sidelineos-play/v1'}
                  </div>
                </div>
              </section>

              {/* Raw Catalog Endpoint Row */}
              <section className="bg-white border border-slate-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">
                    Raw-Endpunkt für SidelineOS-playbook
                  </div>
                  <div className="font-mono text-xs text-slate-900 mt-1 truncate">
                    {RAW_CATALOG_URL}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyCatalogUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      URL kopiert
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      URL kopieren
                    </>
                  )}
                </button>
              </section>

              {/* Prerequisites Checklist Table */}
              <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Voraussetzungen laut AI_HANDSHAKE.md
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Alle verpflichtenden Repository-Dateien, CI-Checks und Lizenzhinweise
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    CLI: node scripts/validate-catalog.mjs
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                        <th className="py-2.5 px-5">Datei</th>
                        <th className="py-2.5 px-4">Aufgabe</th>
                        <th className="py-2.5 px-4 text-right">Größe</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-5 text-right">Aktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {prerequisiteFiles.map((file) => (
                        <tr key={file.path} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-5 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                            {file.path}
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600">{file.role}</td>
                          <td className="py-3 px-4 text-xs font-mono text-slate-500 text-right tabular-nums whitespace-nowrap">
                            {file.bytes.toLocaleString('de-DE')} B
                          </td>
                          <td className="py-3 px-4 text-xs whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Bereit
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openFile(file.path)}
                              className="text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                            >
                              Ansehen
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Format × Side Matrix */}
              <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200">
                  <h2 className="text-base font-semibold text-slate-900">
                    Format- & Seiten-Matrix (Zielstruktur)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verzeichnisstruktur für alle 3 Spielformate — zählt Einträge automatisch bei
                    jedem Schritt mit
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                        <th className="py-2.5 px-5">Format & Feldmaße</th>
                        {SIDE_LIST.map((s) => (
                          <th key={s.value} className="py-2.5 px-4">
                            {s.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {FORMAT_LIST.map((fmt) => {
                        const spec = FORMAT_SPECS[fmt];
                        return (
                          <tr key={fmt} className="hover:bg-slate-50/50">
                            <td className="py-3.5 px-5">
                              <div className="font-medium text-slate-900">{spec.label}</div>
                              <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                                {spec.players} Spieler · {spec.fieldWidthYards} yd × {spec.fieldLengthYards} yd · x ∈ [-{spec.maxAbsX}, {spec.maxAbsX}]
                              </div>
                            </td>
                            {SIDE_LIST.map((s) => {
                              const fCount = catalog.formations.filter(
                                (f) => f.format === fmt && f.side === s.value
                              ).length;
                              const pCount = catalog.plays.filter(
                                (p) => p.format === fmt && p.side === s.value
                              ).length;
                              return (
                                <td key={s.value} className="py-3.5 px-4">
                                  <div className="flex items-center gap-3 text-xs tabular-nums">
                                    <button
                                      type="button"
                                      onClick={() => jumpToMatrixCell(fmt, s.value, 'formations')}
                                      className="text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                                    >
                                      <span className="font-mono font-semibold">{fCount}</span> Form.
                                    </button>
                                    <span className="text-slate-300" aria-hidden="true">
                                      ·
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => jumpToMatrixCell(fmt, s.value, 'plays')}
                                      className="text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
                                    >
                                      <span className="font-mono font-semibold">{pCount}</span> Plays
                                    </button>
                                  </div>
                                  <div className="font-mono text-[11px] text-slate-400 mt-1">
                                    {spec.slug}/{s.value}/
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Validation Issues Panel (if any errors appear during development) */}
              {validation && validation.issues.length > 0 ? (
                <section className="bg-white border border-red-200 rounded-lg p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-red-700 mb-3">
                    <AlertCircle className="w-4 h-4" />
                    Validierungsbefunde ({validation.issues.length})
                  </div>
                  <ul className="space-y-2 text-xs font-mono text-red-800">
                    {validation.issues.map((issue, idx) => (
                      <li key={idx}>
                        [{issue.file}] {issue.message}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          ) : null}

          {section === 'formations' ? (
            <div className="space-y-6">
              {/* Filter Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFormatFilter('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        formatFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Alle Formate
                    </button>
                    {FORMAT_LIST.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormatFilter(fmt)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          formatFilter === fmt
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {FORMAT_SPECS[fmt].label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setSideFilter('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        sideFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Alle Seiten
                    </button>
                    {SIDE_LIST.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setSideFilter(s.value)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          sideFilter === s.value
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative w-full lg:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Formationen filtern…"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              {filteredFormations.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg px-6 py-14 text-center max-w-2xl mx-auto">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Noch keine Formationen hinterlegt
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Alle Zielordner unter{' '}
                    <span className="font-mono text-xs text-slate-800">
                      formations/&lt;format-slug&gt;/&lt;side&gt;/
                    </span>{' '}
                    sind vorbereitet. Sobald wir die ersten{' '}
                    <span className="font-mono text-xs text-slate-800">.formation.json</span>
                    -Dateien anlegen und in <span className="font-mono text-xs">catalog.json</span>{' '}
                    eintragen, erscheinen sie hier direkt mit Live-Spielfeld und Koordinatenprüfung.
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSection('sandbox')}
                      className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Spielfeld-Sandbox öffnen
                    </button>
                    <button
                      type="button"
                      onClick={() => openFile('AI_HANDSHAKE.md')}
                      className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Schema-Vertrag ansehen
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
                    {filteredFormations.map((item) => {
                      const active = item.id === activeFormationEntry?.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedFormationId(item.id)}
                          className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                            active ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="text-sm font-semibold">{item.name}</div>
                          <div
                            className={`text-xs mt-1 flex items-center gap-2 ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            <span>{FORMAT_SPECS[item.format].label}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.side}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">v{item.version}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activeFormationEntry && activeFormationParsed ? (
                    <div className="xl:col-span-8 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">
                            {activeFormationEntry.name}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">
                            {activeFormationEntry.descriptionDe}
                          </p>
                          <div className="text-xs text-slate-500 font-mono mt-1.5 flex flex-wrap items-center gap-2">
                            <span>{activeFormationEntry.path}</span>
                            <span aria-hidden="true">·</span>
                            <span>SHA-256: {activeFormationEntry.sha256.slice(0, 14)}…</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowRawDetail((prev) => !prev)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {showRawDetail ? 'Spielfeld anzeigen' : 'JSON anzeigen'}
                        </button>
                      </div>

                      {showRawDetail ? (
                        <pre className="bg-white border border-slate-200 rounded-lg p-5 font-mono text-xs overflow-x-auto leading-6">
                          {formationRawMap[activeFormationEntry.path]}
                        </pre>
                      ) : (
                        <FootballFieldSvg
                          format={activeFormationEntry.format}
                          side={activeFormationEntry.side}
                          formation={activeFormationParsed}
                          caption={activeFormationEntry.name}
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {section === 'plays' ? (
            <div className="space-y-6">
              {/* Filter Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFormatFilter('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        formatFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Alle Formate
                    </button>
                    {FORMAT_LIST.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setFormatFilter(fmt)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          formatFilter === fmt
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {FORMAT_SPECS[fmt].label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setSideFilter('all')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        sideFilter === 'all'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Alle Seiten
                    </button>
                    {SIDE_LIST.map((s) => (
                      <button
                        key={s.value}
                        type="button"
                        onClick={() => setSideFilter(s.value)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          sideFilter === s.value
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative w-full lg:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Base-Plays filtern…"
                    className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-slate-400"
                  />
                </div>
              </div>

              {filteredPlays.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg px-6 py-14 text-center max-w-2xl mx-auto">
                  <h3 className="text-lg font-semibold text-slate-900">
                    Noch keine Base-Plays hinterlegt
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Die Verzeichnisse unter{' '}
                    <span className="font-mono text-xs text-slate-800">
                      plays/&lt;format-slug&gt;/&lt;side&gt;/
                    </span>{' '}
                    sowie der Parser für <span className="font-mono text-xs">.play.md</span>{' '}
                    (YAML-Frontmatter, Coaching Notes, Assignments und{' '}
                    <span className="font-mono text-xs">play-diagram</span>-Routen & Zonen) sind
                    einsatzbereit.
                  </p>
                  <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSection('sandbox')}
                      className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Spielfeld-Sandbox öffnen
                    </button>
                    <button
                      type="button"
                      onClick={() => openFile('scripts/validate-catalog.mjs')}
                      className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Validator ansehen
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-4 bg-white border border-slate-200 rounded-lg divide-y divide-slate-100 overflow-hidden">
                    {filteredPlays.map((item) => {
                      const active = item.id === activePlayEntry?.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPlayId(item.id)}
                          className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                            active ? 'bg-slate-900 text-white' : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="text-sm font-semibold">{item.name}</div>
                          <div
                            className={`text-xs mt-1 flex items-center gap-2 ${
                              active ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            <span>{item.formation}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.playType}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">v{item.version}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {activePlayEntry && activePlayParsed ? (
                    <div className="xl:col-span-8 space-y-5">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">
                            {activePlayEntry.name}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">
                            {activePlayEntry.descriptionDe}
                          </p>
                          <div className="text-xs text-slate-500 font-mono mt-1.5 flex flex-wrap items-center gap-2">
                            <span>{activePlayEntry.formation}</span>
                            <span aria-hidden="true">·</span>
                            <span>{activePlayEntry.playType}</span>
                            <span aria-hidden="true">·</span>
                            <span>{activePlayEntry.path}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowRawDetail((prev) => !prev)}
                          className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {showRawDetail ? 'Diagramm anzeigen' : 'Markdown anzeigen'}
                        </button>
                      </div>

                      {showRawDetail ? (
                        <pre className="bg-white border border-slate-200 rounded-lg p-5 font-mono text-xs overflow-x-auto leading-6">
                          {activePlayParsed.raw}
                        </pre>
                      ) : (
                        <>
                          <FootballFieldSvg
                            format={activePlayEntry.format}
                            side={activePlayEntry.side}
                            diagram={activePlayParsed.diagram}
                            caption={activePlayEntry.name}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white border border-slate-200 rounded-lg p-4">
                              <h4 className="text-sm font-semibold text-slate-900 mb-2">
                                Coaching Notes
                              </h4>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {activePlayParsed.coachingNotes || 'Keine Coaching Notes hinterlegt.'}
                              </p>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-lg p-4">
                              <h4 className="text-sm font-semibold text-slate-900 mb-2">
                                Assignments
                              </h4>
                              {activePlayParsed.assignments.length > 0 ? (
                                <ul className="space-y-1.5 text-xs text-slate-600">
                                  {activePlayParsed.assignments.map((a, idx) => (
                                    <li key={idx}>
                                      <span className="font-mono font-semibold text-slate-900">
                                        {a.playerId}:
                                      </span>{' '}
                                      {a.text}
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-slate-500">
                                  Keine Assignments hinterlegt.
                                </p>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}

          {section === 'sandbox' ? <SandboxView /> : null}

          {section === 'files' ? (
            <FilesView
              files={allRepoFiles}
              selectedPath={selectedFilePath}
              onSelectPath={setSelectedFilePath}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
