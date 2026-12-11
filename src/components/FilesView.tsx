import React, { useEffect, useState } from 'react';
import { Check, Copy, FileCode2, FileJson, FileText } from 'lucide-react';
import { RepoFileRecord } from '../types/baseplays';
import { computeSha256Hex } from '../lib/repoData';

interface FilesViewProps {
  files: RepoFileRecord[];
  selectedPath: string;
  onSelectPath: (path: string) => void;
}

export const FilesView: React.FC<FilesViewProps> = ({
  files,
  selectedPath,
  onSelectPath,
}) => {
  const [shaMap, setShaMap] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  const selectedFile = files.find((f) => f.path === selectedPath) ?? files[0];

  useEffect(() => {
    let active = true;
    Promise.all(
      files.map(async (f) => [f.path, await computeSha256Hex(f.content)] as const)
    ).then((pairs) => {
      if (!active) return;
      setShaMap(Object.fromEntries(pairs));
    });
    return () => {
      active = false;
    };
  }, [files]);

  const handleCopy = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const getFileIcon = (path: string) => {
    if (path.endsWith('.json')) return <FileJson className="w-4 h-4 text-slate-500 shrink-0" />;
    if (path.endsWith('.mjs') || path.endsWith('.yml')) {
      return <FileCode2 className="w-4 h-4 text-slate-500 shrink-0" />;
    }
    return <FileText className="w-4 h-4 text-slate-500 shrink-0" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
          <h3 className="text-sm font-semibold text-slate-900">Repository-Dateien</h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {files.length} Dateien aktiv im Arbeitsbereich
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {files.map((file) => {
            const isSelected = file.path === selectedFile?.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => onSelectPath(file.path)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                  isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className={isSelected ? 'opacity-90 mt-0.5' : 'mt-0.5'}>
                  {getFileIcon(file.path)}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-mono text-xs truncate ${
                      isSelected ? 'text-white font-medium' : 'text-slate-900 font-medium'
                    }`}
                  >
                    {file.path}
                  </div>
                  <div
                    className={`text-xs mt-0.5 flex items-center gap-2 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    <span className="truncate">{file.role}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
        {selectedFile ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <div className="min-w-0">
                <div className="font-mono text-sm font-semibold text-slate-900 truncate">
                  {selectedFile.path}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>{selectedFile.role}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {selectedFile.bytes.toLocaleString('de-DE')} Bytes
                  </span>
                  {shaMap[selectedFile.path] ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums" title={shaMap[selectedFile.path]}>
                        SHA-256: {shaMap[selectedFile.path].slice(0, 16)}…
                      </span>
                    </>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Inhalt kopiert
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Inhalt kopieren
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto max-h-[640px]">
              <pre className="p-5 font-mono text-xs leading-6 text-slate-800 whitespace-pre">
                {selectedFile.content}
              </pre>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
