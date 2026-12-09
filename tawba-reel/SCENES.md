# Scene language for the At-Tawba projection

Each ayah gets 1–3 **beats**. A beat is a small wordless 2D stick-figure scene, seen from the side,
drawn inside a card. It must show the meaning of that part of the ayah **as Tafsir al-Tabari explains it**.

## Hard rules

- Never depict Allah, the Prophet ﷺ, any prophet, any Companion (named or recognisable by the story), or angels.
  Where the ayah is about them, use props only: `light`, `lamp`, `scroll`, `cave`, an empty `path`, or an
  anonymous crowd reacting. A single figure must never stand for the Prophet ﷺ or a named Companion.
- No words, letters or numbers in a scene. `bubble` props carry only a symbol.
- Fighting is shown only as two groups facing each other with banners/shields, advancing or retreating. No wounds.
- Punishment is `fire` (prop/background), reward is `garden`/`river`/`light`. No figures inside fire.
- At most 8 elements and 10 actions per beat. Prefer 3–5 elements. One clear idea per beat.

## File format

One JSON file per range, `tawba-reel/scenes/aAAA-BBB.json`: a list with one object per ayah, in order.

```json
{
  "ayah": 3,
  "tabari": "short verbatim Arabic quote (max 25 words) from al-Tabari's own explanation of this ayah",
  "meaning": "one English sentence: what this ayah means according to al-Tabari",
  "beats": [
    {
      "from": "",
      "idea": "one English sentence: what we see",
      "bg": "sacred",
      "els": [
        {"id": "crier", "type": "group", "look": "neutral", "n": 1, "x": 30, "face": "right", "hold": "scroll"},
        {"id": "crowd", "type": "group", "look": "opposer", "n": 5, "x": 72, "face": "left"},
        {"id": "moons", "type": "prop", "kind": "moons", "n": 4, "x": 50, "y": "sky"}
      ],
      "acts": [
        {"at": 0.1, "who": "crier", "do": "raise_hands"},
        {"at": 0.4, "who": "moons", "do": "fill", "k": 4},
        {"at": 0.7, "who": "crowd", "do": "exit_right"}
      ]
    }
  ]
}
```

- `from`: for beat 1 always `""`. For later beats: the first 3–4 words of the ayah text (copied from the
  `ayah_text` the tafsir tool returns) where this beat should start. Use a second/third beat only when the ayah
  clearly has two or three different ideas; short ayat get one beat.
- `at`: when the action starts, as a fraction of the beat (0 = start, 1 = end). Keep the last action ≤ 0.85.
- `x`: 0 (left edge) … 100 (right edge). Keep elements between 8 and 92 and at least 12 apart.

## Backgrounds (`bg`)

`desert` · `town` (houses) · `sacred` (the Sacred Mosque precinct in the distance) · `camp` (tents) ·
`mountain` · `plain` · `night` · `garden` · `fire` · `void` (plain; for inner states: hearts, scales, light)

## Elements

### `"type": "group"` — one or more people standing on the ground

| field | values |
|---|---|
| `look` | `believer` (light) · `opposer` (dark) · `hypocrite` (light outline, dark core) · `neutral` (grey) · `woman` · `elder` · `child` · `rich` · `poor` |
| `n` | 1–7 |
| `x` | centre of the group |
| `face` | `left` · `right` |
| `hold` | optional: `scroll` `banner` `shield` `staff` `bag` `lamp` `bowl` `book` |
| `hidden` | optional `true`: starts invisible (bring in with `enter_left` / `enter_right` / `appear`) |

Actions for groups:
`enter_left` `enter_right` `exit_left` `exit_right` `walk` (needs `"to": x`) `turn` (flip facing) `turn_away`
`raise_hands` `lower_hands` `pray` `bow` `prostrate` `sit` `kneel` `stand` `point` `give` (needs `"to": id`)
`swear` (right hand up) `whisper` `shake_no` `nod` `laugh` `weep` `tremble` `fall` `rise` `hide_face` `hop`
`lighten` (becomes light, i.e. believes/repents) `darken` `reveal` (hypocrite's dark core shows) `appear` `disappear`

### `"type": "prop"`

Fields: `kind`, `x`, optional `y` (`ground` default · `mid` · `sky`), optional `size` (`s` `m` `l`),
optional `hidden`, and for `moons` an `n` (1–12), for `bubble` a `sym`.

Kinds:
`scroll` (a covenant/treaty/message) · `moons` (months) · `sun` · `cloud` · `masjid` · `kaaba` · `house` ·
`tent` · `palm` · `tree` · `mountain` · `cave` · `ruins` · `wall` · `gate` · `grave` · `fire` · `garden` ·
`river` · `lamp` · `light` (a beam from above: guidance, calm, help, mercy) · `heart` · `lock` · `scale` ·
`coins` · `bag` · `bowl` · `camel` · `banner` · `shield` · `well` · `crops` · `path` · `chain` · `mask` ·
`book` · `door` · `bubble` (`sym`: `?` `!` `x` `check` `dots` `heart` `coin` `fire`) · `cross` · `check` · `arrow`

Actions for props:
`appear` `disappear` `glow` `dim` `grow` `shrink` `shake` `pulse` `rise` `sink` `move` (needs `"to": x`)
`tear` (scroll) · `fill` (moons, needs `"k"`: how many are lit) · `tilt_left` `tilt_right` `level` (scale) ·
`burn` · `crack` · `collapse` · `open` `close` (gate/door) · `lock` (heart/door) · `spread` (light widens)

## Recurring roles in this surah (use these looks consistently)

- Believers → `believer`. Polytheists / those who broke treaties → `opposer`. Hypocrites → `hypocrite`
  (use `reveal` when the ayah exposes them). People of the Book, Bedouin, bystanders → `neutral`.
- A treaty → `scroll` between two groups (`tear` = broken, `glow` = kept).
- Four months / sacred months / twelve months → `moons` with `fill`.
- Repentance → `lighten`, then `pray`. Sealed heart → `heart` + `lock`. Calm (sakina) / unseen help → `light`.
- Excuses and false oaths → `swear`, then `reveal`. Staying behind → `sit` while others `exit_right`.
