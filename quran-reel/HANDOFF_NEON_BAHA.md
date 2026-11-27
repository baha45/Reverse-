# Hand-off: Al-Hadid 57:20–21 reel → Neon Baha (Blender, on the PC)

Baha decided on 2026-11-27 that this reel moves to the Neon Baha style of `reel-maker`, rendered on his Windows PC with Blender. The cloud session that built the 2D version has no Blender and cannot reach quran.com, so the build happens on the PC. This file is what the PC session needs from the cloud work.

## What carries over

| Item | Where | Notes |
| --- | --- | --- |
| Recitation identified | Surat Al-Hadid, 57:20–21 | Found by Whisper transcript; Baha has not yet confirmed by ear |
| Source video | Baha's own upload, `FDownloader.Net_…_720p_HD.mp4` | 720×1280, 30 fps, 117.93 s, AAC 47 kbps. Not in git; it is on the PC |
| Phrase timings | `ae_package/lyrics.json` | 13 phrases, ±0.5 s, from silence detection + transcript probing |
| Tafsir basis | `WORKFLOW.md` (scene table) | Al-Tabari's wording for each phrase, from Tarteel slug `ar-tafsir-tabari` |
| Reciter square crop | crop 480×480 at x 0, y 290 of the source | Face centred; used with rounded corners and a thin white border |
| Timing method | `WORKFLOW.md`, steps 1 and 3 | ffmpeg `silencedetect` (−32 dB, 0.35 s) then per-segment transcription |

## Ayah timings (one scene per ayah)

| Ayah | Recited from | To | Notes |
| --- | --- | --- | --- |
| 57:20 | 0.9 s | 77.1 s | Nine phrases. He says «وزينة» at about 13.2 s, pauses, and repeats it at 16.6 s |
| pause | 77.1 s | 79.3 s | The reciter's pause between the ayat: the place for the transition |
| 57:21 | 79.3 s | 117.9 s | Stops at «مَن يَشَاءُ». He says «وجنة» at about 89.6 s, pauses, and repeats it at 93.6 s |

**The clip is cut before the end of ayah 21.** «وَاللَّهُ ذُو الْفَضْلِ الْعَظِيمِ» is not recited, so do not display it, or display the ayah only up to «مَن يَشَاءُ».

Pauses in the audio (seconds): 0–0.96, 14.34–16.56, 30.04–31.63, 47.60–49.48, 64.30–65.37, 77.08–78.23, 78.66–79.33, 91.96–93.59, 108.58–109.92.

## What must be redone to meet the Neon Baha rules

1. **Ayah text.** The 2D version used Tarteel's text (simple vowelled script). Neon Baha requires `text_uthmani` from the quran.com API (`verses/by_key/57:20` and `57:21`). Fetch it on the PC; do not reuse the strings in `build/make_data.py`.
2. **Audio.** Use the original recitation untouched. The EQ and reverb WAVs made in the cloud session (`recitation_enhanced*.wav`) break the "recitation never edited" rule; leave them out.
3. **Structure.** Two scenes (one per ayah) with a slow transition in the 77.1–79.3 s pause, instead of thirteen phrase scenes.
4. **Depiction.** The 2D projection had foreground faceless figures, literal flames and a literal garden with a gate. Neon Baha wants people only as distant silhouettes and Paradise, Hell and Judgement kept symbolic.
5. **Translation and end card.** Neither exists yet. Baha earlier chose Arabic ayah only; ask him whether this reel gets the Saheeh International translation. The end card needs the reciter's name, which is not known here.
6. **Layout.** Decide with Baha whether the reciter's square video stays in the frame. He asked for it originally (square, rounded corners, thin white border, Meta Reels safe zones); Neon Baha is described as full-frame worlds.
7. **After Effects.** He originally asked for an After Effects project with editable ayah text. `ae_package/Build_Quran_Reel.jsx` does this for the 2D layout but was never run in After Effects. Ask whether he still wants it.

## Scene ideas grounded in al-Tabari (suggestions, not decisions)

- **57:20 — the parable of the plant.** Al-Tabari: this life is «لعب ولهو تتفكَّهون به، وزينة تتزيَّنون بها»; the plant «ييبس ... بعد أن كان أخضرَ نضرا» then becomes «نبتا يابسا متهشما»; «وما زينة الحياة الدنيا المعجلة لكم ... إلا متاع الغرور». One vast terraced field under a single warm light shaft: green under rain haze, then the light turns harsh and it yellows, then it collapses to stubble and dust as the light withdraws. No people needed.
- **57:21 — the race and the width of the Garden.** Al-Tabari: «سابقوا أيها الناس إلى عمل يوجب لكم مغفرة»; the Garden is «للذين وحدَّوا الله، وصدّقوا رسله» and is «فضل الله تفضل به على المؤمنين». A huge landscape with an immense doorway of warm light on the horizon, far wider than the frame as the camera travels; a few distant silhouettes moving toward it. The Garden stays as light beyond the doorway, never shown literally.

Have someone Baha trusts check the tafsir mapping before publishing; it was read by the model, not reviewed by a scholar.

## What stays in the cloud repo for reference

`quran-reel/projection/` (2D cartoon version), `quran-reel/style_tests/` (paper-cut and miniature tests), `quran-reel/build/` (timing data, lyric renderer, After Effects script generator). None of it is needed to build the Neon Baha version.
