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

  function cleanState(source) {
    const { image, colors, ...serializable } = source;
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

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function mutate(candidate, source, group, random, strength, mode) {
    const choose = (values, current) => pick(random, values, current);
    const direction = random() * 2 - 1;

    if (group === "composition") {
      if (mode === "neighbour") {
        // Layout stays intact. The small object offsets are applied after
        // rebuilding the seeded arrangement below.
        candidate.microCompositionOffset = {
          x: Math.round(direction * (1 + strength * 5)),
          y: Math.round((random() * 2 - 1) * (1 + strength * 4)),
        };
        return;
      }
      candidate.layout = choose(
        ["editorial", "specimen", "monument", "split", "signal"],
        source.layout,
      );
      if (random() < 0.62 * strength + 0.18) {
        candidate.alignment = choose(
          ["left", "center", "right"],
          source.alignment,
        );
      }
    } else if (group === "palette") {
      // Palette families are all dark chromatic systems. A colour-only
      // mutation switches the family without changing editorial content.
      candidate.palette = choose(
        ["unfixedNight", "deepMineral", "violetSulphur", "oxide"],
        source.palette,
      );
    } else if (group === "texture") {
      if (mode === "neighbour") {
        candidate.texture = source.texture;
        candidate.density = clamp(
          Number(source.density ?? 0.18) + direction * (0.015 + strength * 0.055),
          0,
          0.7,
        );
      } else {
        candidate.texture = choose(
          ["grain", "grid", "lines", "none"],
          source.texture,
        );
        candidate.density =
          candidate.texture === "none"
            ? 0
            : Number((0.06 + random() * (0.18 + 0.62 * strength)).toFixed(2));
      }
    } else if (group === "typography") {
      if (mode === "neighbour") {
        candidate.titleTypeface = source.titleTypeface || "serif";
        candidate.supportTypeface = source.supportTypeface || "serif";
        candidate.metaTypeface = source.metaTypeface || "mono";
        candidate.typeRhythm = source.typeRhythm || "balanced";
        candidate.titleScale = clamp(
          Number(source.titleScale || 1) + direction * (0.008 + strength * 0.025),
          0.96,
          1.04,
        );
        candidate.titleTrackingAdjust = clamp(
          Number(source.titleTrackingAdjust || 0) + direction * (0.04 + strength * 0.1),
          -0.25,
          0.25,
        );
        candidate.supportTrackingAdjust = clamp(
          Number(source.supportTrackingAdjust || 0) + (random() * 2 - 1) * (0.04 + strength * 0.12),
          -0.3,
          0.3,
        );
      } else {
        candidate.titleTypeface = choose(
          ["serif", "sans", "condensed", "mono"],
          source.titleTypeface || "serif",
        );
        candidate.supportTypeface = choose(
          ["serif", "sans", "mono"],
          source.supportTypeface || "serif",
        );
        candidate.metaTypeface = choose(
          ["mono", "sans"],
          source.metaTypeface || "mono",
        );
        candidate.typeRhythm = choose(
          ["balanced", "open", "compressed", "offbeat"],
          source.typeRhythm || "balanced",
        );
        candidate.titleScale = clamp(
          Number(source.titleScale || 1) + direction * (0.06 + 0.18 * strength),
          0.82,
          1.22,
        );
        candidate.supportScale = clamp(
          Number(source.supportScale || 1) + (random() * 2 - 1) * 0.08 * strength,
          0.88,
          1.12,
        );
        candidate.titleTrackingAdjust = 0;
        candidate.supportTrackingAdjust = 0;
      }
    } else if (group === "image" && source.imageData) {
      if (mode === "neighbour") {
        candidate.imageTreatment = source.imageTreatment;
        candidate.imageScale = clamp(
          Number(source.imageScale || 1) + direction * (0.012 + strength * 0.04),
          0.85,
          1.25,
        );
        candidate.imageX = clamp(
          Number(source.imageX ?? 50) + direction * (0.8 + strength * 3),
          0,
          100,
        );
        candidate.imageY = clamp(
          Number(source.imageY ?? 50) + (random() * 2 - 1) * (0.8 + strength * 3),
          0,
          100,
        );
      } else {
        candidate.imageTreatment = choose(
          ["photo", "mono", "duotone", "invert"],
          source.imageTreatment,
        );
        candidate.imageScale = clamp(
          Number(source.imageScale || 1) + direction * 0.22 * strength,
          0.75,
          1.7,
        );
        candidate.imageX = clamp(
          Number(source.imageX ?? 50) + direction * 22 * strength,
          0,
          100,
        );
        candidate.imageY = clamp(
          Number(source.imageY ?? 50) + (random() * 2 - 1) * 18 * strength,
          0,
          100,
        );
      }
    }
  }

  function applyMicroCompositionOffset(layers, offset) {
    if (!offset) return;
    const textIds = ["eyebrow", "title", "subtitle", "creditLine"];
    layers.forEach((layer) => {
      if (textIds.includes(layer.id)) {
        layer.x += offset.x;
        layer.y += offset.y;
      } else if (layer.id === "accent-rule") {
        layer.x += offset.x;
        layer.y += offset.y;
      } else if (layer.id === "image-source" || layer.id === "image-placeholder") {
        layer.x -= offset.x;
        layer.y += offset.y;
      }
    });
  }

  function generateCandidates(sourceState, options = {}) {
    const count = [4, 6, 8, 12].includes(Number(options.count))
      ? Number(options.count)
      : 6;
    const mode = MODES[options.mode] ? options.mode : "explore";
    const scope = SCOPES.includes(options.scope) ? options.scope : "balanced";
    const strength = clamp(Number(options.strength ?? 0.45), 0, 1);
    const source = cleanState(sourceState);
    const baseSeed =
      (Math.abs(Math.trunc(Number(source.seed) || 1)) >>> 0) || 1;
    const eligible =
      scope === "balanced"
        ? GROUPS.filter(
            (group) =>
              (group !== "image" || Boolean(source.imageData)) &&
              (mode !== "neighbour" || group !== "palette"),
          )
        : [scope].filter(
            (group) => group !== "image" || Boolean(source.imageData),
          );

    return Array.from({ length: count }, (_, index) => {
      const seed = (baseSeed + Math.imul(index + 1, 0x9e3779b1)) >>> 0;
      const random = CoverRenderer.seededRandom(seed);
      const candidate = cleanState(source);
      candidate.seed = Math.max(1, Math.floor(random() * 999999999));
      const shuffled = shuffle(random, eligible);
      const groupCount =
        scope === "balanced"
          ? Math.max(1, Math.min(shuffled.length, MODES[mode].groups))
          : 1;
      const changes = shuffled.slice(0, groupCount);
      const amount =
        mode === "neighbour"
          ? strength
          : Math.min(1, strength * 0.72 + MODES[mode].intensity * 0.48);

      changes.forEach((group) =>
        mutate(candidate, source, group, random, amount, mode),
      );
      if (scope === "typography" && mode !== "neighbour") {
        const rhythms = ["offbeat", "open", "compressed", "balanced"];
        const displayFaces = ["sans", "serif", "condensed", "mono"];
        const supportFaces = ["serif", "sans", "mono"];
        candidate.typeRhythm = rhythms[index % rhythms.length];
        candidate.titleTypeface = displayFaces[index % displayFaces.length];
        candidate.supportTypeface = supportFaces[(index * 2) % supportFaces.length];
        candidate.metaTypeface = index % 3 === 0 ? "sans" : "mono";
      }
      candidate.layers = CoverRenderer.createDefaultLayers(candidate);
      applyMicroCompositionOffset(
        candidate.layers,
        candidate.microCompositionOffset,
      );
      delete candidate.microCompositionOffset;
      candidate.selectedLayerId = "title";
      delete candidate.marker;

      candidate.typographicSignature = [
        candidate.titleTypeface || "serif",
        candidate.supportTypeface || "serif",
        candidate.metaTypeface || "mono",
        candidate.typeRhythm || "balanced",
      ].join(":");
      return {
        id: `candidate-${index + 1}`,
        mode: MODES[mode].label,
        state: candidate,
        changes,
      };
    });
  }

  const API = { MODES, SCOPES, generateCandidates };
  globalThis.CoverVariation = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
