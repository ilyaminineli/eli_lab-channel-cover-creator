(() => {
  "use strict";
  const GROUPS = ["composition", "palette", "texture", "typography", "image"];
  const MODES = {
    neighbour: { groups: 1, intensity: 0.2, label: "Neighbour" },
    explore: { groups: 2, intensity: 0.48, label: "Explore" },
    remix: { groups: 3, intensity: 0.72, label: "Remix" },
    wild: { groups: 4, intensity: 1, label: "Wild" },
  };
  const SCOPES = [...GROUPS, "balanced"];
  const TYPE_COMPOSITIONS = {
    anchored: { label: "Anchored", title: [0, 0, 1, "left"], support: [0, 0, 1, "left"], rule: 1 },
    offset: { label: "Offset", title: [16, -8, 0.92, "left"], support: [54, 14, 0.78, "left"], rule: 0.76 },
    stacked: { label: "Stacked", title: [0, 0, 0.7, "left"], support: [0, 26, 0.72, "left"], rule: 0.72 },
    counterpoint: { label: "Counterpoint", title: [0, 8, 0.98, "left"], support: [220, 20, 0.62, "right"], rule: 0.66 },
    centered: { label: "Centered", title: [0, -8, 0.98, "center"], support: [16, 14, 0.84, "center"], rule: 0.9 },
    loose: { label: "Loose", title: [-8, 12, 0.86, "left"], support: [14, 34, 0.78, "right"], rule: 0.54 },
  };
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function cleanState(source) {
    const { image, loadedImages, colors, materialPolicy, ...serializable } = source;
    return CoverRenderer.clone(serializable);
  }
  function pick(random, values, current) {
    const alternatives = values.filter((value) => value !== current);
    const pool = alternatives.length ? alternatives : values;
    return pool[Math.floor(random() * pool.length)];
  }
  function shuffle(random, values) {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }
  function createApproximateContext() {
    let font = "400 16px sans-serif";
    return {
      get font() { return font; },
      set font(value) { font = String(value); },
      measureText(value) {
        const match = font.match(/(\d+(?:\.\d+)?)px/);
        const size = match ? Number(match[1]) : 16;
        let width = 0;
        const glyphs = CoverRenderer.graphemes ? CoverRenderer.graphemes(String(value)) : Array.from(String(value));
        glyphs.forEach((glyph) => {
          const code = glyph.codePointAt(0) || 0;
          const wide = (code >= 0x3000 && code <= 0x9fff) ||
            (code >= 0xf900 && code <= 0xfaff) ||
            (code >= 0x3040 && code <= 0x30ff) || code > 0x1f000;
          width += wide ? size : size * 0.55;
        });
        return { width };
      },
    };
  }
  function mutate(candidate, source, group, random, strength, mode) {
    const choose = (values, current) => pick(random, values, current);
    const direction = random() * 2 - 1;
    if (group === "composition") {
      if (mode === "neighbour") {
        candidate.microCompositionOffset = {
          x: Math.round(direction * (1 + strength * 5)),
          y: Math.round((random() * 2 - 1) * (1 + strength * 4)),
        };
      } else {
        candidate.layout = choose(["editorial", "specimen", "monument", "split", "signal"], source.layout);
        if (random() < 0.62 * strength + 0.18) candidate.alignment = choose(["left", "center", "right"], source.alignment);
      }
    } else if (group === "palette") {
      candidate.palette = choose(["unfixedNight", "deepMineral", "violetSulphur", "oxide"], source.palette);
    } else if (group === "texture") {
      if (mode === "neighbour") {
        candidate.texture = source.texture;
        candidate.density = clamp(Number(source.density ?? 0.18) + direction * (0.015 + strength * 0.055), 0, 0.7);
      } else {
        candidate.texture = choose(["grain", "grid", "lines", "none"], source.texture);
        candidate.density = candidate.texture === "none" ? 0 : Number((0.06 + random() * (0.18 + 0.62 * strength)).toFixed(2));
      }
    } else if (group === "typography") {
      if (mode === "neighbour") {
        candidate.titleScale = clamp(Number(source.titleScale || 1) + direction * (0.008 + strength * 0.025), 0.96, 1.04);
        candidate.titleTrackingAdjust = clamp(Number(source.titleTrackingAdjust || 0) + direction * (0.04 + strength * 0.1), -0.25, 0.25);
        candidate.supportTrackingAdjust = clamp(Number(source.supportTrackingAdjust || 0) + (random() * 2 - 1) * (0.04 + strength * 0.12), -0.3, 0.3);
      } else {
        candidate.titleTypeface = choose(["serif", "sans", "condensed", "mono"], source.titleTypeface || "serif");
        candidate.supportTypeface = choose(["serif", "sans", "mono"], source.supportTypeface || "serif");
        candidate.metaTypeface = choose(["mono", "sans"], source.metaTypeface || "mono");
        candidate.typeRhythm = choose(["balanced", "open", "compressed", "offbeat"], source.typeRhythm || "balanced");
        candidate.titleScale = clamp(Number(source.titleScale || 1) + direction * (0.06 + 0.18 * strength), 0.82, 1.22);
        candidate.supportScale = clamp(Number(source.supportScale || 1) + (random() * 2 - 1) * 0.08 * strength, 0.88, 1.12);
        candidate.titleTrackingAdjust = 0;
        candidate.supportTrackingAdjust = 0;
      }
    } else if (group === "image" && source.imageData) {
      if (mode === "neighbour") {
        candidate.imageTreatment = source.imageTreatment;
        candidate.imageScale = clamp(Number(source.imageScale || 1) + direction * (0.012 + strength * 0.04), 0.85, 1.25);
        candidate.imageX = clamp(Number(source.imageX ?? 50) + direction * (0.8 + strength * 3), 0, 100);
        candidate.imageY = clamp(Number(source.imageY ?? 50) + (random() * 2 - 1) * (0.8 + strength * 3), 0, 100);
      } else {
        candidate.imageTreatment = choose(["photo", "mono", "duotone", "invert"], source.imageTreatment);
        candidate.imageScale = clamp(Number(source.imageScale || 1) + direction * 0.22 * strength, 0.75, 1.7);
        candidate.imageX = clamp(Number(source.imageX ?? 50) + direction * 22 * strength, 0, 100);
        candidate.imageY = clamp(Number(source.imageY ?? 50) + (random() * 2 - 1) * 18 * strength, 0, 100);
      }
    }
  }
  function applyTypeComposition(layers, key) {
    const profile = TYPE_COMPOSITIONS[key] || TYPE_COMPOSITIONS.anchored;
    const title = layers.find((layer) => layer.id === "title");
    const support = layers.find((layer) => layer.id === "subtitle");
    const rule = layers.find((layer) => layer.id === "accent-rule");
    if (!title || !support) return;
    const titleBase = { x: title.x, y: title.y, width: title.width };
    const supportBase = { x: support.x, y: support.y, width: support.width };
    const [tdx, tdy, tw, ta] = profile.title;
    const [sdx, sdy, sw, sa] = profile.support;
    title.width = Math.round(titleBase.width * tw);
    title.x = Math.round(clamp(titleBase.x + tdx, 48, CoverRenderer.WIDTH - 48 - title.width));
    title.y = Math.round(clamp(titleBase.y + tdy, 48, CoverRenderer.HEIGHT - 270));
    title.style.align = ta;
    support.width = Math.round(supportBase.width * sw);
    support.x = Math.round(clamp(supportBase.x + sdx, 48, CoverRenderer.WIDTH - 48 - support.width));
    support.y = Math.round(clamp(supportBase.y + sdy, 48, CoverRenderer.HEIGHT - 116));
    support.style.align = sa;
    if (rule) {
      rule.width = Math.max(52, Math.round(108 * profile.rule));
      rule.x = ta === "center" ? title.x + (title.width - rule.width) / 2 :
        ta === "right" ? title.x + title.width - rule.width : title.x;
    }
  }
  function applyMicroCompositionOffset(layers, offset) {
    if (!offset) return;
    const ids = ["eyebrow", "title", "subtitle", "creditLine"];
    layers.forEach((layer) => {
      if (ids.includes(layer.id) || layer.id === "accent-rule") {
        layer.x += offset.x; layer.y += offset.y;
      } else if (layer.id === "image-source" || layer.id === "image-placeholder") {
        layer.x -= offset.x; layer.y += offset.y;
      }
    });
  }
  function ratioScore(value, target, tolerance) {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return Math.round(clamp(100 - Math.abs(value - target) / tolerance * 60, 0, 100));
  }
  function intervalScore(value, minimum, maximum) {
    if (!Number.isFinite(value) || value < 0) return 0;
    if (value < minimum) return Math.round(70 * value / Math.max(1, minimum));
    if (value <= maximum) return 100;
    return Math.round(clamp(100 - (value - maximum) * 0.35, 0, 100));
  }
  function evaluateCandidate(state, context) {
    const ctx = context || createApproximateContext();
    const layers = state.layers || [];
    const byId = (id) => layers.find((layer) => layer.id === id && layer.visible);
    const title = byId("title"), support = byId("subtitle"), eyebrow = byId("eyebrow"), credit = byId("creditLine");
    const roles = [title, support, eyebrow, credit].filter(Boolean);
    if (!roles.length) return {
      quality: 0, overall: 0, fit: 0, hierarchy: 0, spacing: 0, safety: 0,
      density: 0, distinctiveness: 0, notes: ["No visible editorial text"],
    };
    const reports = {};
    roles.forEach((layer) => { reports[layer.id] = CoverRenderer.measureTextLayout(ctx, layer); });
    const overflowCount = roles.filter((layer) => reports[layer.id].overflow).length;
    const fit = Math.round(clamp(100 - overflowCount * 42, 0, 100));
    const titleSize = reports.title ? reports.title.fontSize : 0;
    const supportSize = reports.subtitle ? reports.subtitle.fontSize : 0;
    const details = [reports.eyebrow, reports.creditLine].filter(Boolean).map((item) => item.fontSize);
    const detailSize = details.length ? Math.max(...details) : 10;
    const hierarchy = Math.round(
      ratioScore(titleSize / Math.max(1, supportSize), 2.5, 1.7) * 0.68 +
      ratioScore(supportSize / Math.max(1, detailSize), 2, 1.35) * 0.32
    );
    const titleGap = title && support && reports.title ? support.y - (title.y + reports.title.lineHeight * reports.title.lines.length) : 0;
    const supportGap = support && credit && reports.subtitle ? credit.y - (support.y + reports.subtitle.lineHeight * reports.subtitle.lines.length) : 0;
    const spacing = Math.round(intervalScore(titleGap, 24, 220) * 0.62 + intervalScore(supportGap, 10, 112) * 0.38);
    const safe = 32;
    const safeCount = roles.filter((layer) =>
      layer.x >= safe && layer.y >= safe &&
      layer.x + layer.width <= CoverRenderer.WIDTH - safe &&
      layer.y + layer.height <= CoverRenderer.HEIGHT - safe
    ).length;
    const safety = Math.round(100 * safeCount / roles.length);
    const titleFill = title && reports.title ? Math.max(...reports.title.widths, 0) / Math.max(1, title.width) : 0;
    const supportFill = support && reports.subtitle ? Math.max(...reports.subtitle.widths, 0) / Math.max(1, support.width) : 0;
    const density = Math.round(ratioScore(titleFill, 0.72, 0.55) * 0.7 + ratioScore(supportFill, 0.56, 0.5) * 0.3);
    const quality = Math.round(fit * 0.34 + hierarchy * 0.23 + spacing * 0.19 + safety * 0.14 + density * 0.10);
    const notes = [];
    if (overflowCount) notes.push(overflowCount + " text role(s) need fitting");
    if (titleGap < 0 || supportGap < 0) notes.push("Text blocks collide");
    if (hierarchy < 58) notes.push("Weak scale hierarchy");
    if (safety < 100) notes.push("Text approaches the safe edge");
    if (!notes.length) notes.push(TYPE_COMPOSITIONS[state.typeComposition]?.label || "Clear typographic structure");
    return {
      quality, overall: quality, fit, hierarchy, spacing, safety, density, distinctiveness: 0,
      titleLines: reports.title ? reports.title.lines.length : 0,
      supportLines: reports.subtitle ? reports.subtitle.lines.length : 0,
      titleSize, supportSize, titleSupportGap: Math.round(titleGap), supportCreditGap: Math.round(supportGap), notes,
    };
  }
  function featureDistance(left, right) {
    const byId = (state, id) => (state.layers || []).find((layer) => layer.id === id) || {};
    const lt = byId(left.state, "title"), rt = byId(right.state, "title");
    const ls = byId(left.state, "subtitle"), rs = byId(right.state, "subtitle");
    const ltf = lt.style || {}, rtf = rt.style || {}, lsf = ls.style || {}, rsf = rs.style || {};
    const dimensions = [
      [Math.abs((lt.x || 0) - (rt.x || 0)) / CoverRenderer.WIDTH, 0.12],
      [Math.abs((lt.y || 0) - (rt.y || 0)) / CoverRenderer.HEIGHT, 0.10],
      [Math.abs((lt.width || 0) - (rt.width || 0)) / CoverRenderer.WIDTH, 0.10],
      [Math.abs((ls.x || 0) - (rs.x || 0)) / CoverRenderer.WIDTH, 0.12],
      [Math.abs((ls.y || 0) - (rs.y || 0)) / CoverRenderer.HEIGHT, 0.12],
      [Math.abs((ls.width || 0) - (rs.width || 0)) / CoverRenderer.WIDTH, 0.10],
      [Math.abs((Number(ltf.fontSize) || 0) - (Number(rtf.fontSize) || 0)) / 100, 0.07],
      [Math.abs((Number(lsf.fontSize) || 0) - (Number(rsf.fontSize) || 0)) / 45, 0.05],
      [ltf.align === rtf.align ? 0 : 1, 0.05],
      [lsf.align === rsf.align ? 0 : 1, 0.05],
      [left.state.typeComposition === right.state.typeComposition ? 0 : 1, 0.10],
      [left.state.typeRhythm === right.state.typeRhythm ? 0 : 0.4, 0.04],
    ];
    const total = dimensions.reduce((sum, item) => sum + item[1], 0);
    return dimensions.reduce((sum, item) => sum + clamp(item[0], 0, 1) * item[1], 0) / total;
  }
  function evaluateCandidateSet(candidates, context) {
    candidates.forEach((candidate) => { candidate.evaluation = evaluateCandidate(candidate.state, context); });
    candidates.forEach((candidate, index) => {
      const distances = candidates.filter((other, otherIndex) => otherIndex !== index)
        .map((other) => featureDistance(candidate, other));
      const nearest = distances.length ? Math.min(...distances) : 0;
      candidate.evaluation.distinctiveness = Math.round(clamp(nearest / 0.28 * 100, 0, 100));
      candidate.evaluation.overall = Math.round(candidate.evaluation.quality * 0.86 + candidate.evaluation.distinctiveness * 0.14);
    });
    candidates.sort((left, right) =>
      right.evaluation.overall - left.evaluation.overall ||
      right.evaluation.quality - left.evaluation.quality ||
      left.id.localeCompare(right.id)
    );
    candidates.forEach((candidate, index) => { candidate.rank = index + 1; });
    return candidates;
  }
  function generateCandidates(sourceState, options = {}) {
    const count = [4, 6, 8, 12].includes(Number(options.count)) ? Number(options.count) : 6;
    const mode = MODES[options.mode] ? options.mode : "explore";
    const scope = SCOPES.includes(options.scope) ? options.scope : "balanced";
    const strength = clamp(Number(options.strength ?? 0.45), 0, 1);
    const source = cleanState(sourceState);
    const baseSeed = (Math.abs(Math.trunc(Number(source.seed) || 1)) >>> 0) || 1;
    const compositionKeys = Object.keys(TYPE_COMPOSITIONS);
    const eligible = scope === "balanced"
      ? GROUPS.filter((group) => (group !== "image" || Boolean(source.imageData)) && (mode !== "neighbour" || group !== "palette"))
      : [scope].filter((group) => group !== "image" || Boolean(source.imageData));
    const candidates = Array.from({ length: count }, (_, index) => {
      const random = CoverRenderer.seededRandom((baseSeed + Math.imul(index + 1, 0x9e3779b1)) >>> 0);
      const candidate = cleanState(source);
      candidate.seed = Math.max(1, Math.floor(random() * 999999999));
      const shuffled = shuffle(random, eligible);
      const groups = scope === "balanced" ? Math.max(1, Math.min(shuffled.length, MODES[mode].groups)) : 1;
      const changes = shuffled.slice(0, groups);
      const amount = mode === "neighbour" ? strength : Math.min(1, strength * 0.72 + MODES[mode].intensity * 0.48);
      changes.forEach((group) => mutate(candidate, source, group, random, amount, mode));
      if (scope === "typography" && mode !== "neighbour") {
        const rhythms = ["offbeat", "open", "compressed", "balanced"];
        const displayFaces = ["sans", "serif", "condensed", "mono"];
        const supportFaces = ["serif", "sans", "mono"];
        candidate.typeRhythm = rhythms[index % rhythms.length];
        candidate.titleTypeface = displayFaces[index % displayFaces.length];
        candidate.supportTypeface = supportFaces[(index * 2) % supportFaces.length];
        candidate.metaTypeface = index % 3 === 0 ? "sans" : "mono";
        candidate.typeComposition = compositionKeys[index % compositionKeys.length];
      } else if (changes.includes("typography") && mode !== "neighbour") {
        candidate.typeComposition = pick(random, compositionKeys, source.typeComposition || "anchored");
      } else {
        candidate.typeComposition = source.typeComposition || "anchored";
      }
      const existingImageLayers = (source.layers || [])
        .filter((layer) => layer && layer.type === "image")
        .map((layer) => CoverRenderer.clone(layer));
      candidate.layers = CoverRenderer.createDefaultLayers(candidate);
      if (existingImageLayers.length) {
        const placeholderIndex = candidate.layers.findIndex((layer) =>
          layer.id === "image-source" || layer.id === "image-placeholder",
        );
        if (placeholderIndex >= 0) {
          candidate.layers.splice(placeholderIndex, 1, ...existingImageLayers);
        }
      }
      if (changes.includes("image")) {
        const imageLayers = candidate.layers.filter((layer) => layer.type === "image");
        const profileModel = source.familyProfile || {};
        const ids = [profileModel.primaryFamily, profileModel.secondaryFamily].filter(Boolean);
        const perFragment = ids.length > 0 && ids.every((id) =>
          profileModel.profiles && profileModel.profiles[id] &&
          profileModel.profiles[id].materials && profileModel.profiles[id].materials.perFragmentTreatment === true
        );
        const targets = perFragment ? imageLayers.slice(0, 1) : imageLayers;
        targets.forEach((layer) => {
          layer.imageTreatment = candidate.imageTreatment || layer.imageTreatment;
          layer.imageScale = candidate.imageScale ?? layer.imageScale;
          layer.imageX = candidate.imageX ?? layer.imageX;
          layer.imageY = candidate.imageY ?? layer.imageY;
        });
      }
      applyTypeComposition(candidate.layers, candidate.typeComposition);
      applyMicroCompositionOffset(candidate.layers, candidate.microCompositionOffset);
      delete candidate.microCompositionOffset;
      candidate.selectedLayerId = "title";
      delete candidate.marker;
      candidate.typographicSignature = [
        candidate.typeComposition, candidate.titleTypeface || "serif",
        candidate.supportTypeface || "serif", candidate.metaTypeface || "mono",
        candidate.typeRhythm || "balanced",
      ].join(":");
      return { id: "candidate-" + (index + 1), mode: MODES[mode].label, state: candidate, changes };
    });
    return evaluateCandidateSet(candidates, options.context || createApproximateContext());
  }
  const API = { MODES, SCOPES, TYPE_COMPOSITIONS, generateCandidates, evaluateCandidate, evaluateCandidateSet, featureDistance };
  globalThis.CoverVariation = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
