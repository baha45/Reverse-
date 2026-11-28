# Quran recitation reel — workflow

Input: one recitation video. Output: an After Effects package (editable ayah typography, square reciter video, rendered tafsir projection) plus a preview MP4. Format 1080×1920, 30 fps, Meta Reels safe zones.

## Steps

1. **Identify the recitation.** Extract mono 16 kHz audio, transcribe (Whisper small, Arabic) and match to surah and ayah. The transcript is only used to find the ayah; it is never used as on-screen text.
2. **Verified text.** Ayah text from Tarteel. Tafsir from Tafsir al-Tabari (Tarteel slug `ar-tafsir-tabari`). Nothing is typed from memory; `build/make_data.py` holds the pasted text and slices it by word index.
3. **Phrase timing.** `ffmpeg silencedetect` gives the breath segments; each segment is transcribed, then prefix-probed at 1 s steps to time the phrases inside it. Result: `ae_package/lyrics.json`.
4. **Tafsir projection.** One scene per phrase in the "Neon Baha" look (teal haze, one warm key light, flat stepped shading, angular architecture; see `projection/DESIGN.md`), each grounded in al-Tabari's wording (table below). Built with HyperFrames in `projection/`, rendered to `ae_package/footage/tafsir_projection.mp4`. No text, no depiction of Allah, prophets or angels; people only as tiny distant silhouettes; Paradise and punishment kept symbolic. The earlier cartoon version is kept as `projection/scenes_cartoon.js`.
5. **After Effects script.** `build/gen_jsx.py` writes `ae_package/Build_Quran_Reel.jsx`: square reciter precomp with rounded mask and thin white border, projection card, one timed text layer per phrase with fade, scale and a word-reveal animator, comp markers, safe-zone guide layers.
6. **Preview.** `build/render_lyrics.js` renders the phrases with the same font; `build/preview.sh` composites the preview MP4 with ffmpeg.
7. **Check.** Look at frames across the timeline (text shaping, crop, safe zones) before delivering.

## Layout (1080×1920)

| Element | Position |
| --- | --- |
| Reciter square, 380 px, radius 40, 4 px white border | centre (540, 470) |
| Ayah typography, Amiri Quran 72 | centre y 745 |
| Surah label, 34, gold | centre y 838 |
| Tafsir projection card, 1000×760, radius 44, 4 px white border | centre (540, 1260) |

Meta safe zone used: top 270 px, bottom 670 px, sides 65 px. The reciter and all text sit inside it. The projection card runs to y 1640, which is below the strict ad safe zone but above the Reels caption and button area (bottom 320 px).

## Scenes and their source in Tafsir al-Tabari (57:20–21)

| # | Time | Phrase | Scene | Al-Tabari |
| --- | --- | --- | --- | --- |
| 1 | 0.9–13.1 | اعلموا أنما الحياة الدنيا لعب ولهو | kite, ball, pinwheel | «ما هي إلا لعب ولهو تتفكَّهون به» |
| 2 | 13.1–22.4 | وزينة وتفاخر بينكم | jewels, then two houses outgrowing each other | «وزينة تتزيَّنون بها، وتفاخر بينكم، يفخر بعضكم على بعض بما أولى فيها من رياشها» |
| 3 | 22.4–30.6 | وتكاثر في الأموال والأولاد | growing coin stacks, multiplying figures | «ويباهي بعضكم بعضا بكثرة الأموال والأولاد» |
| 4 | 31.5–36.0 | كمثل غيث أعجب الكفار نباته | rain, green plants rise | the ayah's own image |
| 5 | 36.0–42.6 | ثم يهيج فتراه مصفرا | plants dry and turn yellow | «ثم ييبس ذلك النبات ... بعد أن كان أخضرَ نضرا» |
| 6 | 42.6–48.4 | ثم يكون حطاما | plants collapse into stubble | «يكون نبتا يابسا متهشما» |
| 7 | 49.3–56.3 | وفي الآخرة عذاب شديد | fire | «وفي الآخرة عذاب شديد للكفار» |
| 8 | 56.3–64.8 | ومغفرة من الله ورضوان | dawn, clouds part, flowers | «لأهل الإيمان بالله ورسوله» |
| 9 | 65.2–77.8 | وما الحياة الدنيا إلا متاع الغرور | treasure shimmers, then blows away as dust | «وما زينة الحياة الدنيا المعجلة لكم أيها الناس، إلا متاع الغرور» |
| 10 | 79.2–89.6 | سابقوا إلى مغفرة من ربكم | figures racing toward a light | «سابقوا أيها الناس إلى عمل يوجب لكم مغفرة من ربكم» |
| 11 | 89.6–102.0 | وجنة عرضها كعرض السماء والأرض | garden, camera pulls back and back | the ayah's own image |
| 12 | 102.0–109.0 | أعدت للذين آمنوا بالله ورسله | gate opens onto the garden | «أُعِدَّتْ هذه الجنة للذين آمنوا بالله ورسله، يعني: الذين وحدَّوا الله، وصدّقوا رسله» |
| 13 | 109.8–117.9 | ذلك فضل الله يؤتيه من يشاء | garden bears fruit, light falls | «فضل الله تفضل به على المؤمنين ... بما بسط لهم من الرزق في الدنيا، ووهب لهم من النِّعم» |

The clip ends at «مَن يَشَاءُ»; the ayah's last words «وَاللَّهُ ذُو الْفَضْلِ الْعَظِيمِ» are not recited in it, so they are not shown.

## Rebuild

```bash
python3 build/make_data.py ae_package/lyrics.json
python3 build/gen_jsx.py ae_package/lyrics.json ae_package/Build_Quran_Reel.jsx
(cd projection && npx hyperframes render --output ../ae_package/footage/tafsir_projection.mp4 --fps 30 --quality high)
bash build/preview.sh
```

## Keeping the project organised

- **Board page:** https://claude.ai/artifact/UeCqQGmEeKt3wR7e9rRVFL — every scene with its phrase, al-Tabari basis, stages, Baha's notes, and the two task lists. Source: `board/reel-board.html`; data lives in the page's database (seeded from `board.json`).
- **Side panel (mod):** `mod/reel-board/` — a pane beside the Claude chat that reads `board.json` and shows what is waiting on Baha, what Claude is doing, and the stage of each scene. Open it with `/reel-board`.
- **`board.json`** is the copy Claude keeps current in the repo; the board page's database is where Baha edits notes and ticks tasks.
