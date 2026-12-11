# SidelineOS Playbook Baseplays

Offizieller Basis-Katalog mit wiederverwendbaren American-Football-Formationen (`.formation.json`) und kuratierten Starter-Spielzügen (`.play.md`) für **[SidelineOS-playbook](https://github.com/moritztw/SidelineOS-playbook)**.

## Inhalte & Struktur

- **Formationen (`formations/<format-slug>/<side>/<slug>.formation.json`)**: Schema `sidelineos-formation/v1` für `11-man tackle` (11 Spieler), `9-man tackle` (9 Spieler) und `5v5 flag` (5 Spieler) — jeweils Offense, Defense und Special Teams.
- **Base-Plays (`plays/<format-slug>/<side>/<slug>.play.md`)**: Schema `sidelineos-play/v1` mit YAML-Frontmatter, Coaching Notes, Assignments und deterministischem `play-diagram`-Block.
- **Katalog-Index (`catalog.json`)**: Statischer Index (`schemaVersion: 1`) inklusive SHA-256-Prüfsummen, abrufbar über:
  `https://raw.githubusercontent.com/moritztw/sidelineos-playbook-baseplays/main/catalog.json`

```text
sidelineos-playbook-baseplays/
├── .github/workflows/validate.yml
├── AI_HANDSHAKE.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── README.md
├── catalog.json
├── scripts/validate-catalog.mjs
├── formations/
│   ├── 11-man-tackle/{offense,defense,special_teams}/
│   ├── 9-man-tackle/{offense,defense,special_teams}/
│   └── 5v5-flag/{offense,defense,special_teams}/
└── plays/
    ├── 11-man-tackle/{offense,defense,special_teams}/
    ├── 9-man-tackle/{offense,defense,special_teams}/
    └── 5v5-flag/{offense,defense,special_teams}/
```

## Verwendung in SidelineOS

Im Plugin `SidelineOS-playbook` unter **GitHub / Base-Plays** oder in der **Formationsbibliothek** auf **Aus Repo laden** klicken (`moritztw/sidelineos-playbook-baseplays` ist vorausgewählt).

## Mitwirken & Validierung

Alle verbindlichen Schema-, Koordinaten- und Katalog-Regeln sind in [`AI_HANDSHAKE.md`](./AI_HANDSHAKE.md) dokumentiert.

Vor jedem Commit ausführen:

```bash
node scripts/validate-catalog.mjs --update-hashes
node scripts/validate-catalog.mjs
```

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](./LICENSE). Siehe [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) für Drittanbieter-Nachweise (`obsidian-football-playbook`).
