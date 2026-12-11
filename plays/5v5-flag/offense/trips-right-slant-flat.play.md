---
schema: sidelineos-play/v1
id: 5v5-flag-offense-trips-right-slant-flat
name: "Trips Right — Slant / Flat"
season: "base"
side: offense
format: "5v5 flag"
formation: "Trips Right"
playType: "pass"
ballHash: middle
tags:
  - pass
  - quick-game
  - slant-flat
  - 5v5-flag
  - trips-right
---

# Trips Right — Slant / Flat

## Coaching Notes
Quick-Game Slant/Flat-Konzept für 5v5 Flag (ohne Blocking). QB liest den äußeren Underneath-Defender rechts: sinkt er auf die Slants ab, schneller Ball in die Flat; zieht er in die Flat, Slant-Fenster werfen. Hitch als schneller Ausweg.

## Assignments
- **C**: Backside Hitch (6 yd, Schritt zurück zum Ball)
- **H**: Flat-Route nach rechts (zieht Flat-Defender auseinander)
- **Y**: Quick Slant (3 yd vertikal, harter 45°-Cut nach innen)
- **Z**: Quick Slant (3 yd vertikal, harter 45°-Cut nach innen)
- **QB**: 3-Step Quick-Game Drop; liest Flat-Defender rechts (Slant vs. Flat), Backside-Hitch als Pre-Snap-Option

```play-diagram
{
  "format": "5v5 flag",
  "primarySide": "offense",
  "ballHash": "middle",
  "losYardLine": 25,
  "fieldSpanYards": 28,
  "opposingFormation": "1-3-1",
  "players": [
    {
      "id": "o-1",
      "label": "C",
      "assignmentKey": "C",
      "side": "offense",
      "x": 0,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            0,
            -5
          ],
          [
            -1,
            -4
          ]
        ],
        "kind": "pass",
        "name": "Hitch"
      }
    },
    {
      "id": "o-2",
      "label": "H",
      "assignmentKey": "H",
      "side": "offense",
      "x": 4,
      "y": 1.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            1,
            -1
          ],
          [
            4,
            -1.5
          ]
        ],
        "kind": "pass",
        "name": "Flat"
      }
    },
    {
      "id": "o-3",
      "label": "Y",
      "assignmentKey": "Y",
      "side": "offense",
      "x": 8,
      "y": 1.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            0,
            -3
          ],
          [
            -4.5,
            -7.5
          ]
        ],
        "kind": "pass",
        "name": "Slant"
      }
    },
    {
      "id": "o-4",
      "label": "Z",
      "assignmentKey": "Z",
      "side": "offense",
      "x": 12,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            0,
            -3
          ],
          [
            -4.5,
            -7.5
          ]
        ],
        "kind": "pass",
        "name": "Slant"
      }
    },
    {
      "id": "o-5",
      "label": "QB",
      "assignmentKey": "QB",
      "side": "offense",
      "x": 0,
      "y": 5
    },
    {
      "id": "d-1",
      "label": "R",
      "assignmentKey": "R",
      "side": "defense",
      "x": 0,
      "y": -7
    },
    {
      "id": "d-2",
      "label": "W",
      "assignmentKey": "W",
      "side": "defense",
      "x": -10,
      "y": -5
    },
    {
      "id": "d-3",
      "label": "M",
      "assignmentKey": "M",
      "side": "defense",
      "x": 0,
      "y": -4.5
    },
    {
      "id": "d-4",
      "label": "S",
      "assignmentKey": "S",
      "side": "defense",
      "x": 10,
      "y": -5
    },
    {
      "id": "d-5",
      "label": "FS",
      "assignmentKey": "FS",
      "side": "defense",
      "x": 0,
      "y": -12
    }
  ]
}
```
