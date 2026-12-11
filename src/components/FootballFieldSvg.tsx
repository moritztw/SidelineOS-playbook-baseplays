import React, { useMemo, useState } from 'react';
import {
  DiagramPlayer,
  FORMAT_SPECS,
  FootballFormat,
  FootballSide,
  FormationFile,
  PlayDiagram,
} from '../types/baseplays';

interface FootballFieldSvgProps {
  format: FootballFormat;
  side: FootballSide;
  formation?: FormationFile | null;
  diagram?: PlayDiagram | null;
  caption?: string;
}

export const FootballFieldSvg: React.FC<FootballFieldSvgProps> = ({
  format,
  side,
  formation,
  diagram,
  caption,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const spec = FORMAT_SPECS[format];

  const { players, losYardLine, yMin, yMax } = useMemo(() => {
    if (diagram) {
      const span = Math.min(Math.max(diagram.fieldSpanYards || 28, 22), 55);
      const topDepth = Math.round(span * 0.62);
      const bottomDepth = Math.round(span * 0.38);
      return {
        players: diagram.players,
        losYardLine: diagram.losYardLine ?? 25,
        yMin: -topDepth,
        yMax: bottomDepth,
      };
    }

    if (formation) {
      const ySign = formation.side === 'defense' ? -1 : 1;
      const mapped: DiagramPlayer[] = formation.players.map(([label, x, y], idx) => ({
        id: `${formation.side}_${idx}`,
        label,
        side: formation.side,
        x,
        y: y * ySign,
      }));
      const maxAbsY = mapped.reduce((acc, p) => Math.max(acc, Math.abs(p.y)), 10);
      const depth = Math.max(14, Math.ceil(maxAbsY + 5));
      return {
        players: mapped,
        losYardLine: 25,
        yMin: formation.side === 'defense' ? -depth : -14,
        yMax: formation.side === 'defense' ? 10 : depth,
      };
    }

    return {
      players: [] as DiagramPlayer[],
      losYardLine: 25,
      yMin: -14,
      yMax: 14,
    };
  }, [diagram, formation]);

  const widthPx = 760;
  const padX = 36;
  const padY = 28;
  const usableWidth = widthPx - padX * 2;
  const pxPerYard = usableWidth / spec.fieldWidthYards;
  const totalYardsY = yMax - yMin;
  const heightPx = Math.max(340, Math.min(540, Math.round(totalYardsY * pxPerYard + padY * 2)));
  const usableHeight = heightPx - padY * 2;

  const toSvgX = (xYards: number) => padX + (xYards + spec.fieldWidthYards / 2) * pxPerYard;
  const toSvgY = (yYards: number) => padY + ((yYards - yMin) / totalYardsY) * usableHeight;

  const yardLines = useMemo(() => {
    const lines: number[] = [];
    const start = Math.ceil(yMin / 5) * 5;
    for (let y = start; y <= yMax; y += 5) {
      lines.push(y);
    }
    return lines;
  }, [yMin, yMax]);

  const hashTicks = useMemo(() => {
    const ticks: number[] = [];
    const start = Math.ceil(yMin);
    for (let y = start; y <= yMax; y += 1) {
      if (y % 5 !== 0) ticks.push(y);
    }
    return ticks;
  }, [yMin, yMax]);

  const hoveredPlayer = players.find((p) => p.id === hoveredId) ?? null;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-medium text-slate-900">{spec.label}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{spec.fieldWidthYards} yd Breite</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            x ∈ [-{spec.maxAbsX}, +{spec.maxAbsX}]
          </span>
          {side === 'defense' && formation ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-700">Defense über LOS gespiegelt</span>
            </>
          ) : null}
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-500">
          {(() => {
            const offCount = players.filter((p) => p.side === 'offense').length;
            const defCount = players.filter((p) => p.side === 'defense').length;
            if (offCount > 0 && defCount > 0) {
              return `${offCount} Off · ${defCount} Def`;
            }
            return `${players.length} / ${spec.players} Spieler`;
          })()}
        </div>
      </div>

      <div className="p-4 bg-[#0D2B1D]">
        <svg
          viewBox={`0 0 ${widthPx} ${heightPx}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={caption ?? `${spec.label} Spielfeld-Diagramm`}
        >
          <defs>
            <marker
              id="route-arrow-pass"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#FBBF24" />
            </marker>
            <marker
              id="route-arrow-motion"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#93C5FD" />
            </marker>
          </defs>

          {/* Alternating subtle turf mowing bands */}
          {yardLines.slice(0, -1).map((yVal, idx) => {
            const yTop = toSvgY(yVal);
            const yBot = toSvgY(yardLines[idx + 1]);
            return (
              <rect
                key={`band-${yVal}`}
                x={padX}
                y={yTop}
                width={usableWidth}
                height={Math.max(0, yBot - yTop)}
                fill={idx % 2 === 0 ? '#14442C' : '#113A25'}
              />
            );
          })}

          {/* Sidelines */}
          <rect
            x={padX}
            y={padY}
            width={usableWidth}
            height={usableHeight}
            fill="none"
            stroke="#E2E8F0"
            strokeOpacity={0.7}
            strokeWidth={2}
          />

          {/* 5-yard horizontal lines */}
          {yardLines.map((yVal) => {
            const sy = toSvgY(yVal);
            const isLos = yVal === 0;
            const fieldYd = losYardLine - yVal;
            const displayYd =
              fieldYd > 0 && fieldYd < 100
                ? fieldYd <= 50
                  ? fieldYd
                  : 100 - fieldYd
                : null;
            return (
              <g key={`yd-${yVal}`}>
                <line
                  x1={padX}
                  y1={sy}
                  x2={padX + usableWidth}
                  y2={sy}
                  stroke={isLos ? '#F59E0B' : '#FFFFFF'}
                  strokeOpacity={isLos ? 0.95 : 0.25}
                  strokeWidth={isLos ? 2.2 : 1}
                  strokeDasharray={isLos ? '7 4' : undefined}
                />
                {displayYd !== null && displayYd % 10 === 0 && !isLos ? (
                  <>
                    <text
                      x={padX + 14}
                      y={sy + 4}
                      fill="#FFFFFF"
                      fillOpacity={0.38}
                      fontSize={10}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {displayYd}
                    </text>
                    <text
                      x={padX + usableWidth - 26}
                      y={sy + 4}
                      fill="#FFFFFF"
                      fillOpacity={0.38}
                      fontSize={10}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {displayYd}
                    </text>
                  </>
                ) : null}
              </g>
            );
          })}

          {/* Hash marks */}
          {hashTicks.map((yVal) => {
            const sy = toSvgY(yVal);
            const leftHash = toSvgX(-spec.hashOffsetYards);
            const rightHash = toSvgX(spec.hashOffsetYards);
            return (
              <g key={`hash-${yVal}`} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1}>
                <line x1={leftHash - 4} y1={sy} x2={leftHash + 4} y2={sy} />
                <line x1={rightHash - 4} y1={sy} x2={rightHash + 4} y2={sy} />
              </g>
            );
          })}

          {/* Center axis (x = 0) */}
          <line
            x1={toSvgX(0)}
            y1={padY}
            x2={toSvgX(0)}
            y2={padY + usableHeight}
            stroke="#FFFFFF"
            strokeOpacity={0.14}
            strokeDasharray="3 5"
          />

          {/* Ball marker on LOS */}
          <ellipse
            cx={toSvgX(0)}
            cy={toSvgY(0)}
            rx={6}
            ry={3.5}
            fill="#92400E"
            stroke="#FDE68A"
            strokeWidth={1.2}
          />
          <text
            x={padX + usableWidth - 4}
            y={toSvgY(0) - 6}
            textAnchor="end"
            fill="#FCD34D"
            fontSize={10}
            fontFamily="JetBrains Mono, monospace"
          >
            LOS (y=0)
          </text>

          {/* Coverage Zones */}
          {players.map((p) => {
            if (p.route?.kind !== 'zone' || p.route.centerX == null || p.route.centerY == null) {
              return null;
            }
            const cx = toSvgX(p.route.centerX);
            const cy = toSvgY(p.route.centerY);
            const rx = (p.route.zoneRadius ?? 6) * pxPerYard;
            const ry = ((p.route.zoneRadiusY ?? 3.5) / totalYardsY) * usableHeight;
            return (
              <g key={`zone-${p.id}`}>
                <ellipse
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  fill="#38BDF8"
                  fillOpacity={0.18}
                  stroke="#7DD3FC"
                  strokeWidth={1.4}
                  strokeDasharray="5 3"
                />
                {p.route.name ? (
                  <text
                    x={cx}
                    y={cy + 3}
                    textAnchor="middle"
                    fill="#E0F2FE"
                    fontSize={9.5}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {p.route.name}
                  </text>
                ) : null}
              </g>
            );
          })}

          {/* Pre-snap motions */}
          {players.map((p) => {
            if (!p.preSnapMotion || p.preSnapMotion.length < 2) return null;
            const pts = p.preSnapMotion
              .map(([dx, dy]) => `${toSvgX(p.x + dx)},${toSvgY(p.y + dy)}`)
              .join(' ');
            return (
              <polyline
                key={`motion-${p.id}`}
                points={pts}
                fill="none"
                stroke="#93C5FD"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                markerEnd="url(#route-arrow-motion)"
              />
            );
          })}

          {/* Routes & Blocks */}
          {players.map((p) => {
            if (!p.route?.points || p.route.points.length < 2) return null;
            const absPts = p.route.points.map(([dx, dy]) => [p.x + dx, p.y + dy] as const);
            const ptsStr = absPts.map(([ax, ay]) => `${toSvgX(ax)},${toSvgY(ay)}`).join(' ');
            const isBlock = p.route.kind === 'block';
            const isZone = p.route.kind === 'zone';
            const strokeColor = isBlock ? '#CBD5E1' : isZone ? '#7DD3FC' : '#FBBF24';

            const last = absPts[absPts.length - 1];
            const prev = absPts[absPts.length - 2];
            const x1 = toSvgX(prev[0]);
            const y1 = toSvgY(prev[1]);
            const x2 = toSvgX(last[0]);
            const y2 = toSvgY(last[1]);
            const angle = Math.atan2(y2 - y1, x2 - x1);
            const perpX = Math.cos(angle + Math.PI / 2) * 6;
            const perpY = Math.sin(angle + Math.PI / 2) * 6;

            return (
              <g key={`route-${p.id}`}>
                <polyline
                  points={ptsStr}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isBlock ? 2 : 2.4}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  markerEnd={!isBlock && !isZone ? 'url(#route-arrow-pass)' : undefined}
                />
                {isBlock ? (
                  <line
                    x1={x2 - perpX}
                    y1={y2 - perpY}
                    x2={x2 + perpX}
                    y2={y2 + perpY}
                    stroke={strokeColor}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                ) : null}
              </g>
            );
          })}

          {/* Players */}
          {players.map((p) => {
            const cx = toSvgX(p.x);
            const cy = toSvgY(p.y);
            const isOutOfBounds = Math.abs(p.x) > spec.maxAbsX;
            const isHovered = hoveredId === p.id;
            const isDefense = p.side === 'defense';
            const isSpecial = p.side === 'special_teams';

            const fillColor = isOutOfBounds
              ? '#DC2626'
              : isDefense
                ? '#1E293B'
                : isSpecial
                  ? '#0F766E'
                  : '#FFFFFF';
            const strokeColor = isOutOfBounds
              ? '#FCA5A5'
              : isDefense
                ? '#38BDF8'
                : isSpecial
                  ? '#99F6E4'
                  : '#0F172A';
            const textColor = isOutOfBounds || isDefense || isSpecial ? '#FFFFFF' : '#0F172A';

            return (
              <g
                key={p.id}
                transform={`translate(${cx}, ${cy})`}
                onMouseEnter={() => setHoveredId(p.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                {isDefense ? (
                  <polygon
                    points="0,-13 13,10 -13,10"
                    fill={fillColor}
                    stroke={isHovered ? '#FBBF24' : strokeColor}
                    strokeWidth={isHovered ? 2.5 : 1.8}
                  />
                ) : (
                  <circle
                    r={isHovered ? 13 : 11.5}
                    fill={fillColor}
                    stroke={isHovered ? '#F59E0B' : strokeColor}
                    strokeWidth={isHovered ? 2.5 : 1.8}
                  />
                )}
                <text
                  y={isDefense ? 5 : 3.5}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize={p.label.length > 2 ? 8 : 9.5}
                  fontWeight={700}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive coordinate readout bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 border-t border-slate-200 bg-white text-xs text-slate-600">
        {hoveredPlayer ? (
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className="font-semibold text-slate-900">{hoveredPlayer.label}</span>
            <span aria-hidden="true">·</span>
            <span>x = {hoveredPlayer.x} yd</span>
            <span aria-hidden="true">·</span>
            <span>y = {hoveredPlayer.y} yd</span>
            {hoveredPlayer.route?.name ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-800">{hoveredPlayer.route.name}</span>
              </>
            ) : null}
          </div>
        ) : (
          <span>Spieler überfahren für exakte Yard-Koordinaten (x = Feldmitte, y = Abstand LOS)</span>
        )}
        <span className="font-mono tabular-nums text-slate-500">
          Feldlänge: {spec.fieldLengthYards} + 2×10 yd
        </span>
      </div>
    </div>
  );
};
