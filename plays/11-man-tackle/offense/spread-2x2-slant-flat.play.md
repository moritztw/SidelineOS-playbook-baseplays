---
schema: sidelineos-play/v1
id: 11-man-tackle-offense-spread-2x2-slant-flat
name: "Spread 2x2 — Slant / Flat"
season: "base"
side: offense
format: "11-man tackle"
formation: "Spread 2x2"
playType: "pass"
ballHash: middle
tags:
  - pass
  - quick-game
  - slant-flat
  - 11-man-tackle
  - spread-2x2
---

# Spread 2x2 — Slant / Flat

## Coaching Notes
Quick-Game Slant/Flat-Konzept mit Half-Slide Pass-Protection. QB liest den Flat-Defender rechts: öffnet das Fenster nach innen, wirft er die Double-Slants (Y/Z), sonst schneller Checkdown in die Flat; X bietet links den 1-gegen-1 Hitch.

## Assignments
- **LT**: Pass-Protection: Reach Block nach links
- **LG**: Pass-Protection: Reach Block nach links
- **C**: Pass-Protection: Base Block frontal
- **RG**: Pass-Protection: Reach Block nach rechts
- **RT**: Pass-Protection: Reach Block nach rechts
- **X**: Backside Hitch (6 yd, Schritt zurück zum Ball)
- **H**: Quick Slant (3 yd vertikal, harter 45°-Cut nach innen)
- **Y**: Quick Slant (3 yd vertikal, harter 45°-Cut nach innen)
- **Z**: Quick Slant (3 yd vertikal, harter 45°-Cut nach innen)
- **QB**: 3-Step Quick-Game Drop; liest Flat-Defender rechts (Slant vs. Flat), Backside-Hitch als Pre-Snap-Option
- **RB**: Flat-Route nach rechts (zieht Flat-Defender auseinander)

```play-diagram
{
  "format": "11-man tackle",
  "primarySide": "offense",
  "ballHash": "middle",
  "losYardLine": 25,
  "fieldSpanYards": 28,
  "opposingFormation": "3-4",
  "players": [
    {
      "id": "o-1",
      "label": "LT",
      "assignmentKey": "LT",
      "side": "offense",
      "x": -4,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            -1.8,
            -1.8
          ]
        ],
        "kind": "block",
        "name": "Reach Block",
        "direction": "left"
      }
    },
    {
      "id": "o-2",
      "label": "LG",
      "assignmentKey": "LG",
      "side": "offense",
      "x": -2,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            -1.8,
            -1.8
          ]
        ],
        "kind": "block",
        "name": "Reach Block",
        "direction": "left"
      }
    },
    {
      "id": "o-3",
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
            -2.2
          ]
        ],
        "kind": "block",
        "name": "Block"
      }
    },
    {
      "id": "o-4",
      "label": "RG",
      "assignmentKey": "RG",
      "side": "offense",
      "x": 2,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            1.8,
            -1.8
          ]
        ],
        "kind": "block",
        "name": "Reach Block"
      }
    },
    {
      "id": "o-5",
      "label": "RT",
      "assignmentKey": "RT",
      "side": "offense",
      "x": 4,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            1.8,
            -1.8
          ]
        ],
        "kind": "block",
        "name": "Reach Block"
      }
    },
    {
      "id": "o-6",
      "label": "X",
      "assignmentKey": "X",
      "side": "offense",
      "x": -20,
      "y": 0.5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            0,
            -6
          ],
          [
            1,
            -4.5
          ]
        ],
        "kind": "pass",
        "name": "Hitch"
      }
    },
    {
      "id": "o-7",
      "label": "H",
      "assignmentKey": "H",
      "side": "offense",
      "x": -13,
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
            5,
            -8
          ]
        ],
        "kind": "pass",
        "name": "Slant"
      }
    },
    {
      "id": "o-8",
      "label": "Y",
      "assignmentKey": "Y",
      "side": "offense",
      "x": 13,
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
            -5,
            -8
          ]
        ],
        "kind": "pass",
        "name": "Slant"
      }
    },
    {
      "id": "o-9",
      "label": "Z",
      "assignmentKey": "Z",
      "side": "offense",
      "x": 20,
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
            -5,
            -8
          ]
        ],
        "kind": "pass",
        "name": "Slant"
      }
    },
    {
      "id": "o-10",
      "label": "QB",
      "assignmentKey": "QB",
      "side": "offense",
      "x": 0,
      "y": 5
    },
    {
      "id": "o-11",
      "label": "RB",
      "assignmentKey": "RB",
      "side": "offense",
      "x": 2,
      "y": 5,
      "route": {
        "points": [
          [
            0,
            0
          ],
          [
            2,
            -1
          ],
          [
            7,
            -2.5
          ]
        ],
        "kind": "pass",
        "name": "Flat"
      }
    },
    {
      "id": "d-1",
      "label": "E",
      "assignmentKey": "E",
      "side": "defense",
      "x": 6.5,
      "y": -1
    },
    {
      "id": "d-2",
      "label": "DT",
      "assignmentKey": "DT",
      "side": "defense",
      "x": -3.5,
      "y": -1
    },
    {
      "id": "d-3",
      "label": "NT",
      "assignmentKey": "NT",
      "side": "defense",
      "x": 0,
      "y": -1
    },
    {
      "id": "d-4",
      "label": "DE",
      "assignmentKey": "DE",
      "side": "defense",
      "x": 3.5,
      "y": -1
    },
    {
      "id": "d-5",
      "label": "W",
      "assignmentKey": "W",
      "side": "defense",
      "x": -6.5,
      "y": -1
    },
    {
      "id": "d-6",
      "label": "M",
      "assignmentKey": "M",
      "side": "defense",
      "x": -3.5,
      "y": -5
    },
    {
      "id": "d-7",
      "label": "S",
      "assignmentKey": "S",
      "side": "defense",
      "x": 3.5,
      "y": -5
    },
    {
      "id": "d-8",
      "label": "C",
      "assignmentKey": "C right",
      "side": "defense",
      "x": -19,
      "y": -7
    },
    {
      "id": "d-9",
      "label": "C",
      "assignmentKey": "C left",
      "side": "defense",
      "x": 19,
      "y": -7
    },
    {
      "id": "d-10",
      "label": "FS",
      "assignmentKey": "FS",
      "side": "defense",
      "x": -6,
      "y": -12
    },
    {
      "id": "d-11",
      "label": "SS",
      "assignmentKey": "SS",
      "side": "defense",
      "x": 6,
      "y": -10
    }
  ]
}
```
