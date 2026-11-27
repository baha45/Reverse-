/* Build_Quran_Reel.jsx
   Builds the editable After Effects project for Surat Al-Hadid 57:20-21.
   Run in After Effects: File > Scripts > Run Script File...
   Keep this file next to the "footage" and "fonts" folders. Install fonts/AmiriQuran.ttf first.
   Ayah text: Tarteel (verified). Do not retype it; edit timing, size, colour and animation freely. */
(function () {
  var W = 1080, H = 1920, FPS = 30, DUR = 117.9;
  var FONT = "AmiriQuran-Regular", FONT_SIZE = 72;
  var CREAM = [0.965, 0.914, 0.784], GOLD = [0.914, 0.706, 0.298], BG = [0.043, 0.122, 0.141];
  var LYRIC_Y = 745, LABEL_Y = 838;
  var CHEIKH = {size: 380, x: 540, y: 470, radius: 40};      // square crop of the reciter
  var PROJ = {w: 1000, h: 760, x: 540, y: 1260, radius: 44};  // tafsir projection card
  var LABEL = "\u0633\u0648\u0631\u0629\u0020\u0627\u0644\u062D\u062F\u064A\u062F\u0020\u00B7\u0020\u0627\u0644\u0622\u064A\u062A\u0627\u0646\u0020\u0662\u0660\u0020\u2013\u0020\u0662\u0661";
  var PHRASES = [
    {id:"L01", ayah:"57:20", t0:0.9, t1:13.1, scene:"play and amusement", text:"\u0627\u0639\u0652\u0644\u064E\u0645\u064F\u0648\u0627\u0020\u0623\u064E\u0646\u064E\u0651\u0645\u064E\u0627\u0020\u0627\u0644\u0652\u062D\u064E\u064A\u064E\u0627\u0629\u064F\u0020\u0627\u0644\u062F\u064F\u0651\u0646\u0652\u064A\u064E\u0627\u0020\u0644\u064E\u0639\u0650\u0628\u064C\u0020\u0648\u064E\u0644\u064E\u0647\u0652\u0648\u064C"},
    {id:"L02", ayah:"57:20", t0:13.1, t1:22.4, scene:"adornment and boasting", text:"\u0648\u064E\u0632\u0650\u064A\u0646\u064E\u0629\u064C\u0020\u0648\u064E\u062A\u064E\u0641\u064E\u0627\u062E\u064F\u0631\u064C\u0020\u0628\u064E\u064A\u0652\u0646\u064E\u0643\u064F\u0645\u0652"},
    {id:"L03", ayah:"57:20", t0:22.4, t1:30.6, scene:"rivalry in wealth and children", text:"\u0648\u064E\u062A\u064E\u0643\u064E\u0627\u062B\u064F\u0631\u064C\u0020\u0641\u0650\u064A\u0020\u0627\u0644\u0652\u0623\u064E\u0645\u0652\u0648\u064E\u0627\u0644\u0650\u0020\u0648\u064E\u0627\u0644\u0652\u0623\u064E\u0648\u0652\u0644\u064E\u0627\u062F\u0650\u0020\u06D6"},
    {id:"L04", ayah:"57:20", t0:31.5, t1:36.0, scene:"rain whose growth pleases", text:"\u0643\u064E\u0645\u064E\u062B\u064E\u0644\u0650\u0020\u063A\u064E\u064A\u0652\u062B\u064D\u0020\u0623\u064E\u0639\u0652\u062C\u064E\u0628\u064E\u0020\u0627\u0644\u0652\u0643\u064F\u0641\u064E\u0651\u0627\u0631\u064E\u0020\u0646\u064E\u0628\u064E\u0627\u062A\u064F\u0647\u064F"},
    {id:"L05", ayah:"57:20", t0:36.0, t1:42.6, scene:"it dries and turns yellow", text:"\u062B\u064F\u0645\u064E\u0651\u0020\u064A\u064E\u0647\u0650\u064A\u062C\u064F\u0020\u0641\u064E\u062A\u064E\u0631\u064E\u0627\u0647\u064F\u0020\u0645\u064F\u0635\u0652\u0641\u064E\u0631\u064B\u0651\u0627"},
    {id:"L06", ayah:"57:20", t0:42.6, t1:48.4, scene:"it becomes broken stubble", text:"\u062B\u064F\u0645\u064E\u0651\u0020\u064A\u064E\u0643\u064F\u0648\u0646\u064F\u0020\u062D\u064F\u0637\u064E\u0627\u0645\u064B\u0627\u0020\u06D6"},
    {id:"L07", ayah:"57:20", t0:49.3, t1:56.3, scene:"severe punishment in the Hereafter", text:"\u0648\u064E\u0641\u0650\u064A\u0020\u0627\u0644\u0652\u0622\u062E\u0650\u0631\u064E\u0629\u0650\u0020\u0639\u064E\u0630\u064E\u0627\u0628\u064C\u0020\u0634\u064E\u062F\u0650\u064A\u062F\u064C"},
    {id:"L08", ayah:"57:20", t0:56.3, t1:64.8, scene:"forgiveness and good pleasure", text:"\u0648\u064E\u0645\u064E\u063A\u0652\u0641\u0650\u0631\u064E\u0629\u064C\u0020\u0645\u0650\u0651\u0646\u064E\u0020\u0627\u0644\u0644\u064E\u0651\u0647\u0650\u0020\u0648\u064E\u0631\u0650\u0636\u0652\u0648\u064E\u0627\u0646\u064C\u0020\u06DA"},
    {id:"L09", ayah:"57:20", t0:65.2, t1:77.8, scene:"enjoyment of delusion", text:"\u0648\u064E\u0645\u064E\u0627\u0020\u0627\u0644\u0652\u062D\u064E\u064A\u064E\u0627\u0629\u064F\u0020\u0627\u0644\u062F\u064F\u0651\u0646\u0652\u064A\u064E\u0627\u0020\u0625\u0650\u0644\u064E\u0651\u0627\u0020\u0645\u064E\u062A\u064E\u0627\u0639\u064F\u0020\u0627\u0644\u0652\u063A\u064F\u0631\u064F\u0648\u0631\u0650"},
    {id:"L10", ayah:"57:21", t0:79.2, t1:89.6, scene:"race to forgiveness", text:"\u0633\u064E\u0627\u0628\u0650\u0642\u064F\u0648\u0627\u0020\u0625\u0650\u0644\u064E\u0649\u0670\u0020\u0645\u064E\u063A\u0652\u0641\u0650\u0631\u064E\u0629\u064D\u0020\u0645\u0650\u0651\u0646\u0020\u0631\u064E\u0651\u0628\u0650\u0651\u0643\u064F\u0645\u0652"},
    {id:"L11", ayah:"57:21", t0:89.6, t1:102.0, scene:"a Garden as wide as heaven and earth", text:"\u0648\u064E\u062C\u064E\u0646\u064E\u0651\u0629\u064D\u0020\u0639\u064E\u0631\u0652\u0636\u064F\u0647\u064E\u0627\u0020\u0643\u064E\u0639\u064E\u0631\u0652\u0636\u0650\u0020\u0627\u0644\u0633\u064E\u0651\u0645\u064E\u0627\u0621\u0650\u0020\u0648\u064E\u0627\u0644\u0652\u0623\u064E\u0631\u0652\u0636\u0650"},
    {id:"L12", ayah:"57:21", t0:102.0, t1:109.0, scene:"prepared for the believers", text:"\u0623\u064F\u0639\u0650\u062F\u064E\u0651\u062A\u0652\u0020\u0644\u0650\u0644\u064E\u0651\u0630\u0650\u064A\u0646\u064E\u0020\u0622\u0645\u064E\u0646\u064F\u0648\u0627\u0020\u0628\u0650\u0627\u0644\u0644\u064E\u0651\u0647\u0650\u0020\u0648\u064E\u0631\u064F\u0633\u064F\u0644\u0650\u0647\u0650\u0020\u06DA"},
    {id:"L13", ayah:"57:21", t0:109.8, t1:117.9, scene:"the bounty of Allah", text:"\u0630\u064E\u0670\u0644\u0650\u0643\u064E\u0020\u0641\u064E\u0636\u0652\u0644\u064F\u0020\u0627\u0644\u0644\u064E\u0651\u0647\u0650\u0020\u064A\u064F\u0624\u0652\u062A\u0650\u064A\u0647\u0650\u0020\u0645\u064E\u0646\u0020\u064A\u064E\u0634\u064E\u0627\u0621\u064F\u0020\u06DA"}
  ];

  var here = new File($.fileName).parent;
  function imp(name) {
    var f = new File(here.fsName + "/footage/" + name);
    if (!f.exists) { alert("Missing file:\n" + f.fsName); return null; }
    return app.project.importFile(new ImportOptions(f));
  }
  function roundedRect(w, h, r) {
    var k = r * 0.5523, s = new Shape();
    s.vertices = [[r, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [r, h], [0, h - r], [0, r]];
    s.inTangents = [[-k, 0], [0, 0], [0, -k], [0, 0], [k, 0], [0, 0], [0, k], [0, 0]];
    s.outTangents = [[0, 0], [k, 0], [0, 0], [0, k], [0, 0], [-k, 0], [0, 0], [0, -k]];
    s.closed = true; return s;
  }
  function addMask(layer, w, h, r) {
    var m = layer.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    m.property("ADBE Mask Shape").setValue(roundedRect(w, h, r));
  }
  function addBorder(comp, name, w, h, r, x, y, color, width) {
    var sl = comp.layers.addShape(); sl.name = name;
    var grp = sl.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
    var c = grp.property("ADBE Vectors Group");
    var rect = c.addProperty("ADBE Vector Shape - Rect");
    rect.property("ADBE Vector Rect Size").setValue([w, h]);
    rect.property("ADBE Vector Rect Roundness").setValue(r);
    var st = c.addProperty("ADBE Vector Graphic - Stroke");
    st.property("ADBE Vector Stroke Color").setValue([color[0], color[1], color[2], 1]);
    st.property("ADBE Vector Stroke Width").setValue(width);
    sl.property("ADBE Transform Group").property("ADBE Position").setValue([x, y]);
    return sl;
  }
  function addText(comp, name, str, size, color, y) {
    var tl = comp.layers.addText(str); tl.name = name;
    var prop = tl.property("ADBE Text Properties").property("ADBE Text Document");
    var td = prop.value;
    td.font = FONT; td.fontSize = size; td.applyFill = true; td.fillColor = color; td.applyStroke = false;
    td.justification = ParagraphJustification.CENTER_JUSTIFY;
    prop.setValue(td);
    var r = tl.sourceRectAtTime(0, false), tr = tl.property("ADBE Transform Group");
    tr.property("ADBE Anchor Point").setValue([r.left + r.width / 2, r.top + r.height / 2]);
    tr.property("ADBE Position").setValue([W / 2, y]);
    return tl;
  }
  function ease(prop) {
    try { var e = new KeyframeEase(0, 75); for (var k = 1; k <= prop.numKeys; k++) {
      var n = prop.keyInTemporalEase(k).length, a = []; for (var j = 0; j < n; j++) a.push(e);
      prop.setTemporalEaseAtKey(k, a, a); } } catch (err) {}
  }

  app.beginUndoGroup("Build Quran Reel");
  var cheikhFile = imp("cheikh_source.mp4"), projFile = imp("tafsir_projection.mp4");
  if (!cheikhFile || !projFile) { app.endUndoGroup(); return; }
  var fFoot = app.project.items.addFolder("01_Footage"), fComp = app.project.items.addFolder("02_Comps");
  cheikhFile.parentFolder = fFoot; projFile.parentFolder = fFoot;

  // square crop of the reciter (move the footage inside this comp to reframe)
  var sq = app.project.items.addComp("CHEIKH_SQUARE", 480, 480, 1, DUR, FPS); sq.parentFolder = fComp;
  var src = sq.layers.add(cheikhFile); src.name = "cheikh_source (reframe here)";
  src.property("ADBE Transform Group").property("ADBE Position").setValue([360, 350]);

  var comp = app.project.items.addComp("REEL_Hadid_57_20-21", W, H, 1, DUR, FPS); comp.parentFolder = fComp;
  var bg = comp.layers.addSolid(BG, "BG", W, H, 1, DUR); bg.locked = true;

  var pj = comp.layers.add(projFile); pj.name = "TAFSIR PROJECTION (rendered video)";
  var s = PROJ.w / projFile.width * 100;
  pj.property("ADBE Transform Group").property("ADBE Scale").setValue([s, s]);
  pj.property("ADBE Transform Group").property("ADBE Position").setValue([PROJ.x, PROJ.y]);
  addMask(pj, projFile.width, projFile.height, PROJ.radius * 100 / s);
  try { pj.audioEnabled = false; } catch (e1) {}
  addBorder(comp, "Projection border", PROJ.w, PROJ.h, PROJ.radius, PROJ.x, PROJ.y, [1, 1, 1], 4);

  var ch = comp.layers.add(sq); ch.name = "CHEIKH (square, audio)";
  var cs = CHEIKH.size / 480 * 100;
  ch.property("ADBE Transform Group").property("ADBE Scale").setValue([cs, cs]);
  ch.property("ADBE Transform Group").property("ADBE Position").setValue([CHEIKH.x, CHEIKH.y]);
  addMask(ch, 480, 480, CHEIKH.radius * 100 / cs);
  // recitation audio (optional files): reverb version plays, dry enhanced version is kept muted for A/B
  var audioFiles = [["recitation_enhanced.wav", "RECITATION AUDIO (enhanced, dry)"], ["recitation_enhanced_reverb.wav", "RECITATION AUDIO (enhanced + reverb)"]];
  var audioLayers = [];
  for (var a = 0; a < audioFiles.length; a++) {
    var af = new File(here.fsName + "/footage/" + audioFiles[a][0]);
    if (!af.exists) continue;
    var ai = app.project.importFile(new ImportOptions(af)); ai.parentFolder = fFoot;
    var al = comp.layers.add(ai); al.name = audioFiles[a][1]; audioLayers.push(al);
  }
  if (audioLayers.length) {
    try { ch.audioEnabled = false; for (var b = 0; b < audioLayers.length - 1; b++) audioLayers[b].audioEnabled = false; } catch (e6) {}
  }
  addBorder(comp, "Cheikh border", CHEIKH.size, CHEIKH.size, CHEIKH.radius, CHEIKH.x, CHEIKH.y, [1, 1, 1], 4);

  var lab = addText(comp, "Surah label", LABEL, 34, GOLD, LABEL_Y);
  var lo = lab.property("ADBE Transform Group").property("ADBE Opacity");
  lo.setValueAtTime(0.3, 0); lo.setValueAtTime(1.3, 100); lo.setValueAtTime(DUR - 0.8, 100); lo.setValueAtTime(DUR - 0.1, 0);

  var animatorFailed = false;
  for (var i = 0; i < PHRASES.length; i++) {
    var p = PHRASES[i];
    var tl = addText(comp, p.id + "  " + p.ayah + "  " + p.scene, p.text, FONT_SIZE, CREAM, LYRIC_Y);
    tl.inPoint = p.t0; tl.outPoint = p.t1;
    var tr = tl.property("ADBE Transform Group");
    var op = tr.property("ADBE Opacity");
    op.setValueAtTime(p.t0, 0); op.setValueAtTime(p.t0 + 0.45, 100); op.setValueAtTime(p.t1 - 0.35, 100); op.setValueAtTime(p.t1, 0);
    var sc = tr.property("ADBE Scale");
    sc.setValueAtTime(p.t0, [94, 94]); sc.setValueAtTime(p.t0 + 0.9, [100, 100]); sc.setValueAtTime(p.t1, [103, 103]);
    ease(sc);
    // word-by-word reveal that follows the pace of the recitation
    try {
      var an = tl.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
      an.name = "Word reveal";
      var ap = an.property("ADBE Text Animator Properties");
      ap.addProperty("ADBE Text Opacity").setValue(0);
      ap.addProperty("ADBE Text Position 3D").setValue([0, 26, 0]);
      var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
      sel.property("ADBE Text Range Advanced").property("ADBE Text Range Type2").setValue(3); // words
      var st = sel.property("ADBE Text Percent Start");
      st.setValueAtTime(p.t0 + 0.1, 0); st.setValueAtTime(p.t0 + Math.max(1.2, (p.t1 - p.t0) * 0.7), 100);
    } catch (e2) { animatorFailed = true; }
    try { comp.markerProperty.setValueAtTime(p.t0, new MarkerValue(p.id + " " + p.scene)); } catch (e3) {}
  }

  // Meta Reels safe zone (guide only, never renders)
  var g = addBorder(comp, "SAFE ZONE guide (top 270, bottom 670, sides 65)", 950, 980, 0, 540, 760, [0, 0.9, 1], 2);
  g.guideLayer = true;
  var g2 = addBorder(comp, "Reels UI line guide (bottom 320)", 1080, 2, 0, 540, 1600, [1, 0.3, 0.6], 2);
  g2.guideLayer = true;

  app.endUndoGroup();
  comp.openInViewer();
  var msg = "Reel built: " + PHRASES.length + " lyric layers.";
  try {
    var check = comp.layer("Surah label").property("ADBE Text Properties").property("ADBE Text Document").value.font;
    if (check !== FONT) msg += "\n\nFont not found (got " + check + "). Install fonts/AmiriQuran.ttf, restart After Effects and run the script again.";
  } catch (e4) {}
  if (animatorFailed) msg += "\n\nThe word-reveal animator could not be added in this version; layers use fade and scale only.";
  try { app.project.save(new File(here.fsName + "/Quran_Reel_Hadid_57_20-21.aep")); msg += "\n\nSaved next to the script."; } catch (e5) {}
  alert(msg);
})();
