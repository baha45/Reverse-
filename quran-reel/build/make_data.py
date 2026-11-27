# Builds lyrics.json from the verified ayah text (Tarteel, 57:20-21) and the phrase timings.
import json, sys
A20 = "اعْلَمُوا أَنَّمَا الْحَيَاةُ الدُّنْيَا لَعِبٌ وَلَهْوٌ وَزِينَةٌ وَتَفَاخُرٌ بَيْنَكُمْ وَتَكَاثُرٌ فِي الْأَمْوَالِ وَالْأَوْلَادِ ۖ كَمَثَلِ غَيْثٍ أَعْجَبَ الْكُفَّارَ نَبَاتُهُ ثُمَّ يَهِيجُ فَتَرَاهُ مُصْفَرًّا ثُمَّ يَكُونُ حُطَامًا ۖ وَفِي الْآخِرَةِ عَذَابٌ شَدِيدٌ وَمَغْفِرَةٌ مِّنَ اللَّهِ وَرِضْوَانٌ ۚ وَمَا الْحَيَاةُ الدُّنْيَا إِلَّا مَتَاعُ الْغُرُورِ"
A21 = "سَابِقُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا كَعَرْضِ السَّمَاءِ وَالْأَرْضِ أُعِدَّتْ لِلَّذِينَ آمَنُوا بِاللَّهِ وَرُسُلِهِ ۚ ذَٰلِكَ فَضْلُ اللَّهِ يُؤْتِيهِ مَن يَشَاءُ ۚ وَاللَّهُ ذُو الْفَضْلِ الْعَظِيمِ"
w20, w21 = A20.split(" "), A21.split(" ")
assert len(w20) == 42 and len(w21) == 27, (len(w20), len(w21))
rows = [
 ("57:20", w20, 0, 6, 0.9, 13.1, "play and amusement"),
 ("57:20", w20, 6, 9, 13.1, 22.4, "adornment and boasting"),
 ("57:20", w20, 9, 14, 22.4, 30.6, "rivalry in wealth and children"),
 ("57:20", w20, 14, 19, 31.5, 36.0, "rain whose growth pleases"),
 ("57:20", w20, 19, 23, 36.0, 42.6, "it dries and turns yellow"),
 ("57:20", w20, 23, 27, 42.6, 48.4, "it becomes broken stubble"),
 ("57:20", w20, 27, 31, 49.3, 56.3, "severe punishment in the Hereafter"),
 ("57:20", w20, 31, 36, 56.3, 64.8, "forgiveness and good pleasure"),
 ("57:20", w20, 36, 42, 65.2, 77.8, "enjoyment of delusion"),
 ("57:21", w21, 0, 5, 79.2, 89.6, "race to forgiveness"),
 ("57:21", w21, 5, 10, 89.6, 102.0, "a Garden as wide as heaven and earth"),
 ("57:21", w21, 10, 16, 102.0, 109.0, "prepared for the believers"),
 ("57:21", w21, 16, 23, 109.8, 117.9, "the bounty of Allah"),
]
out = [{"id": i + 1, "ayah": a, "text": " ".join(w[s:e]), "in": tin, "out": tout, "scene": sc} for i, (a, w, s, e, tin, tout, sc) in enumerate(rows)]
json.dump({"surah": "Al-Hadid", "surah_ar": "سورة الحديد", "range": "57:20-21", "source": "Tarteel (ayah text), Tafsir al-Tabari via Tarteel slug ar-tafsir-tabari", "duration": 117.93, "phrases": out}, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(out), "phrases")
