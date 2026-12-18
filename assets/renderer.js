(() => {
  "use strict";

  const WIDTH = 1280;
  const HEIGHT = 720;
  const TYPEFACES = {
    serif: '"Noto Serif JP", "Yu Mincho", "Hiragino Mincho ProN", Georgia, serif',
    sans: '"Noto Sans JP", "Yu Gothic", "Hiragino Kaku Gothic ProN", Arial, sans-serif',
    condensed: '"Roboto Condensed", "Arial Narrow", "Noto Sans JP", sans-serif',
    mono: '"IBM Plex Mono", "Noto Sans Mono", "SFMono-Regular", Consolas, monospace',
  };

  const TYPE_ROLES = {
    display: {
      label: "Display",
      defaultFace: "serif",
      faces: ["serif", "sans", "condensed", "mono"],
      minSize: 30,
      maxLines: 2,
    },
    supporting: {
      label: "Supporting",
      defaultFace: "serif",
      faces: ["serif", "sans", "mono"],
      minSize: 17,
      maxLines: 2,
    },
    metadata: {
      label: "Metadata",
      defaultFace: "mono",
      faces: ["mono", "sans"],
      minSize: 10,
      maxLines: 1,
    },
  };

  const TYPE_RHYTHMS = {
    balanced: {
      label: "Balanced", titleScale: 1, titleTracking: -0.65, titleLeading: 1.08,
      titleWeight: 650, supportScale: 1, supportTracking: 0.35, supportLeading: 1.2,
      supportWeight: 500, supportOffsetX: 0, supportOffsetY: 0, metaScale: 1, metaTracking: 0.35,
    },
    open: {
      label: "Open", titleScale: 1.02, titleTracking: 0.1, titleLeading: 1.18,
      titleWeight: 600, supportScale: 1.04, supportTracking: 1.05, supportLeading: 1.28,
      supportWeight: 400, supportOffsetX: 0, supportOffsetY: 8, metaScale: 0.98, metaTracking: 0.65,
    },
    compressed: {
      label: "Compressed", titleScale: 0.98, titleTracking: -1.35, titleLeading: 1.0,
      titleWeight: 700, supportScale: 0.92, supportTracking: -0.1, supportLeading: 1.12,
      supportWeight: 600, supportOffsetX: 0, supportOffsetY: -3, metaScale: 0.92, metaTracking: 0.15,
    },
    offbeat: {
      label: "Offbeat", titleScale: 1.06, titleTracking: -0.35, titleLeading: 1.06,
      titleWeight: 700, supportScale: 1.1, supportTracking: 0.15, supportLeading: 1.24,
      supportWeight: 400, supportOffsetX: 16, supportOffsetY: 12, metaScale: 0.96, metaTracking: 0.7,
    },
  };

  const TYPE_BASE_SIZES = {
    editorial: 80, specimen: 86, split: 72, signal: 100, monument: 112,
  };

  function applyTypographySystem(state, layers) {
    const rhythm = TYPE_RHYTHMS[state.typeRhythm] || TYPE_RHYTHMS.balanced;
    const face = (key, fallback) => TYPEFACES[state[key]] || TYPEFACES[fallback];
    const layer = (id) => layers.find((item) => item.id === id);
    const title = layer("title");
    const supporting = layer("subtitle");
    const eyebrow = layer("eyebrow");
    const credit = layer("creditLine");
    const rule = layer("accent-rule");
    const alignment = state.layout === "monument" ? "center" : state.alignment || "left";

    if (title) {
      title.style = {
        ...title.style,
        fontFamily: face("titleTypeface", "serif"),
        fontSize: (TYPE_BASE_SIZES[state.layout] || TYPE_BASE_SIZES.editorial) *
          Number(state.titleScale ?? 1) * rhythm.titleScale,
        minFontSize: TYPE_ROLES.display.minSize,
        maxLines: TYPE_ROLES.display.maxLines,
        fontWeight: rhythm.titleWeight,
        lineHeight: rhythm.titleLeading,
        letterSpacing: rhythm.titleTracking + Number(state.titleTrackingAdjust || 0),
        autoFit: true,
        align: alignment,
      };
    }
    if (supporting && title) {
      supporting.style = {
        ...supporting.style,
        fontFamily: face("supportTypeface", "serif"),
        fontSize: 30 * rhythm.supportScale * Number(state.supportScale ?? 1),
        minFontSize: TYPE_ROLES.supporting.minSize,
        maxLines: TYPE_ROLES.supporting.maxLines,
        fontWeight: rhythm.supportWeight,
        lineHeight: rhythm.supportLeading,
        letterSpacing: rhythm.supportTracking + Number(state.supportTrackingAdjust || 0),
        autoFit: true,
        align: alignment,
      };
    }
    [eyebrow, credit].forEach((item) => {
      if (!item) return;
      item.style = {
        ...item.style,
        fontFamily: face("metaTypeface", "mono"),
        autoFit: true,
        maxLines: TYPE_ROLES.metadata.maxLines,
      };
    });
    if (eyebrow) {
      eyebrow.style.fontSize = 17 * rhythm.metaScale;
      eyebrow.style.minFontSize = TYPE_ROLES.metadata.minSize;
      eyebrow.style.fontWeight = 400;
      eyebrow.style.lineHeight = 1.25;
      eyebrow.style.letterSpacing = 2.1 * rhythm.metaScale;
      eyebrow.style.align = alignment;
    }
    if (credit) {
      credit.style.fontSize = 14 * rhythm.metaScale;
      credit.style.minFontSize = TYPE_ROLES.metadata.minSize;
      credit.style.fontWeight = 400;
      credit.style.lineHeight = 1.2;
      credit.style.letterSpacing = rhythm.metaTracking + Number(state.metaTrackingAdjust || 0);
      credit.style.align = alignment;
    }
    if (rule && title) {
      rule.x = alignment === "right"
        ? title.x + title.width - rule.width
        : alignment === "center"
          ? title.x + (title.width - rule.width) / 2
          : title.x;
    }
    return layers;
  }

  // The default deliberately combines dark chromatic surfaces with mineral yellow,
  // violet and bone. It avoids treating pink/blue as a universal binary vocabulary.
  const PALETTES = {
    unfixedNight: {
      label: "Unfixed / night spectrum",
      bg: "#101116",
      panel: "#1d1b29",
      panelAlt: "#20282b",
      ink: "#eeeadd",
      muted: "#aaa5b7",
      accent: "#d8d17d",
      secondary: "#706887",
      tertiary: "#56736f",
      rust: "#986b55",
    },
    deepMineral: {
      label: "Deep mineral",
      bg: "#0d1515",
      panel: "#172522",
      panelAlt: "#202b2b",
      ink: "#e6e7d9",
      muted: "#a5b4aa",
      accent: "#d5a16b",
      secondary: "#537c75",
      tertiary: "#72628a",
      rust: "#a66a52",
    },
    violetSulphur: {
      label: "Violet / sulphur",
      bg: "#14111b",
      panel: "#241c32",
      panelAlt: "#292637",
      ink: "#eee9df",
      muted: "#b9adc4",
      accent: "#d7d17d",
      secondary: "#78648f",
      tertiary: "#4e7979",
      rust: "#a36d5a",
    },
    oxide: {
      label: "Oxide / paper",
      bg: "#211a18",
      panel: "#342723",
      panelAlt: "#3d3028",
      ink: "#f0e3d1",
      muted: "#b9a99b",
      accent: "#d58b65",
      secondary: "#906450",
      tertiary: "#66776b",
      rust: "#bc7659",
    },
    custom: {
      label: "Custom accent",
      bg: "#101116",
      panel: "#1d1b29",
      panelAlt: "#20282b",
      ink: "#eeeadd",
      muted: "#aaa5b7",
      accent: "#d8d17d",
      secondary: "#706887",
      tertiary: "#56736f",
      rust: "#986b55",
    },
  };

  const IMAGE_FILTERS = {
    photo: "none",
    mono: "grayscale(1) contrast(1.08)",
    duotone: "sepia(.62) saturate(.8) contrast(1.08)",
    invert: "grayscale(1) invert(1)",
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));

  function seededRandom(seed) {
    let value = (Number(seed) || 1) >>> 0;
    return () => {
      value += 0x6d2b79f5;
      let t = value;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeLayer(id, name, type, properties = {}) {
    return {
      id,
      name,
      type,
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      editable: true,
      role: null,
      text: "",
      style: {},
      ...properties,
    };
  }

  function createDefaultLayers(state) {
    const palette = PALETTES[state.palette] || PALETTES.unfixedNight;
    const random = seededRandom(state.seed);
    const typeRhythm = TYPE_RHYTHMS[state.typeRhythm] || TYPE_RHYTHMS.balanced;
    const layers = [];
    const add = (id, name, type, properties) =>
      layers.push(makeLayer(id, name, type, properties));

    add("background", "Background", "rect", {
      x: 0,
      y: 0,
      width: WIDTH,
      height: HEIGHT,
      locked: true,
      style: { themeToken: "bg" },
    });
    add("surface-texture", "Surface texture", "texture", {
      x: 0,
      y: 0,
      width: WIDTH,
      height: HEIGHT,
      opacity: 0.22,
      editable: false,
    });

    const layout = state.layout || "editorial";
    const imageBox =
      layout === "specimen"
        ? { x: 760, y: 110, width: 410, height: 500 }
        : layout === "split"
          ? { x: 470, y: 0, width: 810, height: 720 }
          : layout === "monument" || layout === "signal"
            ? { x: 0, y: 0, width: WIDTH, height: HEIGHT }
            : { x: 748, y: 150, width: 430, height: 430 };

    if (layout === "split") {
      add("split-panel", "Split field", "rect", {
        x: 0,
        y: 0,
        width: 470,
        height: HEIGHT,
        style: { themeToken: "panel" },
      });
    }
    if (layout === "editorial" || layout === "specimen") {
      add("image-panel", "Image field backing", "rect", {
        x: imageBox.x - 20,
        y: imageBox.y - 20,
        width: imageBox.width + 40,
        height: imageBox.height + 40,
        opacity: 0.52,
        style: { themeToken: "panelAlt" },
      });
    }
    if (layout === "monument" || layout === "signal") {
      add("image-overlay", "Image contrast field", "rect", {
        x: 0,
        y: 0,
        width: WIDTH,
        height: HEIGHT,
        opacity: layout === "signal" ? 0.55 : 0.66,
        style: { themeToken: "bg" },
      });
    }

    const imageLayerProperties = {
      x: imageBox.x,
      y: imageBox.y,
      width: imageBox.width,
      height: imageBox.height,
      role: "image",
      imageScale: state.imageScale || 1,
      imageX: state.imageX ?? 50,
      imageY: state.imageY ?? 50,
      imageTreatment: state.imageTreatment || "photo",
      imageContrast: state.contrast ?? 1,
      imageFit: state.imageFit || "cover",
      style: { strokeToken: "accent", strokeWidth: 2, dash: [10, 12] },
    };
    if (state.imageData) {
      add("image-source", "Artwork", "image", imageLayerProperties);
    } else {
      add(
        "image-placeholder",
        "Image placeholder",
        "placeholder",
        imageLayerProperties,
      );
    }

    if (layout === "specimen") {
      add("specimen-top-rule", "Upper rule", "rect", {
        x: 92,
        y: 190,
        width: 1096,
        height: 1,
        opacity: 0.7,
        style: { themeToken: "secondary" },
      });
      add("specimen-bottom-rule", "Lower rule", "rect", {
        x: 92,
        y: 610,
        width: 1096,
        height: 1,
        opacity: 0.7,
        style: { themeToken: "secondary" },
      });
    }

    if (layout === "signal") {
      add("signal-edge", "Signal edge", "rect", {
        x: 0,
        y: 0,
        width: 14,
        height: HEIGHT,
        style: { themeToken: "accent" },
      });
      add("signal-header", "Signal header", "rect", {
        x: 0,
        y: 0,
        width: WIDTH,
        height: 10,
        style: { themeToken: "accent" },
      });
    }

    const centered = layout === "monument";
    const titleBox =
      layout === "split"
        ? { x: 76, y: 252, width: 350, height: 230 }
        : layout === "monument"
          ? { x: 92, y: 244, width: 1096, height: 250 }
          : layout === "signal"
            ? { x: 92, y: 260, width: 1096, height: 245 }
            : layout === "specimen"
              ? { x: 92, y: 260, width: 620, height: 232 }
              : { x: 92, y: 245, width: 620, height: 230 };

    const textAlign = centered ? "center" : state.alignment || "left";
    const family = TYPEFACES[state.typeface] || TYPEFACES.serif;
    const defaultTextStyle = {
      fontFamily: family,
      fontWeight: 600,
      colorToken: "ink",
      align: textAlign,
      lineHeight: 1.08,
      letterSpacing: 0,
      minFontSize: 18,
      autoFit: true,
    };

    add("eyebrow", "Eyebrow", "text", {
      x: 92,
      y: 96,
      width: centered ? 1096 : 640,
      height: 34,
      role: "eyebrow",
      text: state.eyebrow || "eli_lab",
      style: {
        ...defaultTextStyle,
        fontFamily: TYPEFACES[state.metaTypeface] || TYPEFACES.mono,
        fontWeight: 400,
        fontSize: 17,
        minFontSize: 11,
        colorToken: "muted",
        lineHeight: 1.25,
        letterSpacing: 2.4,
      },
    });
    add("title", "Cover title", "text", {
      ...titleBox,
      role: "title",
      text: state.title || "さよならもなく",
      style: {
        ...defaultTextStyle,
        fontSize: TYPE_BASE_SIZES[layout] || TYPE_BASE_SIZES.editorial,
        minFontSize: 32,
        fontWeight: 700,
        lineHeight: 1.12,
        letterSpacing: -1,
      },
    });

    const ruleY =
      layout === "specimen"
        ? 510
        : layout === "split"
          ? 500
          : layout === "signal"
            ? 520
            : layout === "monument"
              ? 510
              : 488;
    const ruleX = centered
      ? WIDTH / 2 - 54
      : textAlign === "right"
        ? titleBox.x + titleBox.width - 108
        : textAlign === "center"
          ? WIDTH / 2 - 54
          : titleBox.x;
    add("accent-rule", "Accent rule", "rect", {
      x: ruleX,
      y: ruleY,
      width: 108,
      height: 4,
      style: { themeToken: "accent" },
    });
    add("subtitle", "Supporting title", "text", {
      x: titleBox.x + typeRhythm.supportOffsetX,
      y: ruleY + 34 + typeRhythm.supportOffsetY,
      width: titleBox.width,
      height: 56,
      role: "subtitle",
      text: state.subtitle || "WITHOUT FAREWELL",
      style: {
        ...defaultTextStyle,
        fontFamily: TYPEFACES[state.supportTypeface] || TYPEFACES.serif,
        fontSize: 30,
        minFontSize: 18,
        fontWeight: 500,
        colorToken: "muted",
        lineHeight: 1.2,
        letterSpacing: 0.5,
      },
    });
    add("creditLine", "Vocal / production credit", "text", {
      x: titleBox.x,
      y: 590,
      width: titleBox.width,
      height: 28,
      role: "credit",
      text: state.creditLine || "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
      style: {
        ...defaultTextStyle,
        fontFamily: TYPEFACES[state.metaTypeface] || TYPEFACES.mono,
        fontSize: 14,
        minFontSize: 10,
        fontWeight: 400,
        colorToken: "muted",
        lineHeight: 1.2,
        letterSpacing: 0.35,
      },
    });
    add("edge-frame", "Outer frame", "rect", {
      x: 32,
      y: 32,
      width: 1216,
      height: 656,
      opacity: 0.46,
      style: { fill: "transparent", strokeToken: "secondary", strokeWidth: 1 },
    });
    if (layout === "editorial") {
      add("registration-top", "Top registration mark", "rect", {
        x: 748,
        y: 38,
        width: 430,
        height: 10,
        opacity: 0.58,
        style: { themeToken: "muted" },
      });
      add("registration-bottom", "Bottom registration mark", "rect", {
        x: 748,
        y: 672,
        width: 430,
        height: 10,
        opacity: 0.58,
        style: { themeToken: "muted" },
      });
    }
    applyTypographySystem(state, layers);
    return layers;
  }

  function normalizeLayers(layers) {
    if (!Array.isArray(layers)) return [];
    const ids = new Set();
    return layers
      .filter((layer) => {
        if (!layer || typeof layer.id !== "string" || ids.has(layer.id))
          return false;
        ids.add(layer.id);
        return true;
      })
      .map((layer) => ({
        ...makeLayer(layer.id, layer.name || layer.id, layer.type || "rect"),
        ...layer,
        style: { ...(layer.style || {}) },
        x: Number.isFinite(Number(layer.x)) ? Number(layer.x) : 0,
        y: Number.isFinite(Number(layer.y)) ? Number(layer.y) : 0,
        width: Math.max(
          1,
          Number.isFinite(Number(layer.width)) ? Number(layer.width) : 1,
        ),
        height: Math.max(
          1,
          Number.isFinite(Number(layer.height)) ? Number(layer.height) : 1,
        ),
        opacity: Math.max(0, Math.min(1, Number(layer.opacity ?? 1))),
        visible: layer.visible !== false,
        locked: layer.locked === true,
      }));
  }

  const NO_LINE_START =
    /^[、。，．？！…：；・ー〜～）］｝〉》」』】〕〙〗〟’”ぁぃぅぇぉっゃゅょゎゕゖァィゥェォッャュョヮヵヶ]/u;
  const NO_LINE_END = /[（［｛〈《「『【〔〘〖〝‘“]$/u;

  function graphemes(text) {
    const value = String(text ?? "");
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      return Array.from(
        new Intl.Segmenter("ja", { granularity: "grapheme" }).segment(value),
        (item) => item.segment,
      );
    }
    return Array.from(value);
  }

  function splitIntoWords(text) {
    return String(text ?? "")
      .split("\n")
      .map((paragraph) => {
        if (!paragraph) return { tokens: [], empty: true };
        if (typeof Intl !== "undefined" && Intl.Segmenter) {
          return {
            tokens: Array.from(
              new Intl.Segmenter("ja", { granularity: "word" }).segment(paragraph),
              (item) => item.segment,
            ),
            empty: false,
          };
        }
        return {
          tokens: paragraph.match(/\s+|[^\s]+/gu) || [paragraph],
          empty: false,
        };
      });
  }

  function measureRun(ctx, text, letterSpacing) {
    const count = graphemes(text).length;
    return ctx.measureText(text).width + Math.max(0, count - 1) * letterSpacing;
  }

  function wrapText(ctx, text, maxWidth, letterSpacing = 0) {
    const result = [];
    const limit = Math.max(1, Number(maxWidth) || 1);
    const appendLongToken = (initialLine, token) => {
      let line = initialLine;
      for (const glyph of graphemes(token)) {
        const candidate = line + glyph;
        if (!line || measureRun(ctx, candidate, letterSpacing) <= limit) {
          line = candidate;
          continue;
        }
        const previous = graphemes(line);
        const last = previous[previous.length - 1] || "";
        if (NO_LINE_START.test(glyph) && previous.length > 1) {
          result.push(previous.slice(0, -1).join("").trimEnd());
          line = last + glyph;
        } else if (NO_LINE_END.test(last) && previous.length > 1) {
          result.push(previous.slice(0, -1).join("").trimEnd());
          line = last + glyph;
        } else if (NO_LINE_START.test(glyph) && last) {
          line += glyph;
        } else {
          result.push(line.trimEnd());
          line = glyph;
        }
      }
      return line;
    };

    for (const paragraph of splitIntoWords(text)) {
      if (paragraph.empty) {
        result.push("");
        continue;
      }
      let line = "";
      for (let token of paragraph.tokens) {
        if (/^\s+$/u.test(token)) {
          if (!line) continue;
          if (measureRun(ctx, line + token, letterSpacing) <= limit) {
            line += token;
          } else {
            result.push(line.trimEnd());
            line = "";
          }
          continue;
        }
        if (!line) {
          line = appendLongToken("", token);
          continue;
        }
        if (measureRun(ctx, line + token, letterSpacing) <= limit) {
          line += token;
          continue;
        }
        let carry = "";
        const first = graphemes(token)[0] || "";
        const last = graphemes(line).slice(-1)[0] || "";
        if (NO_LINE_END.test(last) || NO_LINE_START.test(first)) {
          const parts = graphemes(line);
          if (NO_LINE_END.test(last) && parts.length === 1) {
            const following = graphemes(token);
            line += following.shift() || "";
            token = following.join("");
            line = appendLongToken(line, token);
            continue;
          }
          if (parts.length > 1) {
            carry = parts.pop();
            line = parts.join("");
          }
        }
        if (line) result.push(line.trimEnd());
        line = appendLongToken(carry, token);
      }
      if (line || !result.length) result.push(line.trimEnd());
    }
    return result.length ? result : [""];
  }

  function measureTextLayout(ctx, layer) {
    const style = layer.style || {};
    let fontSize = Math.max(1, Number(style.fontSize) || 24);
    const minFontSize = Math.max(1, Number(style.minFontSize) || fontSize);
    const maxWidth = Math.max(1, Number(layer.width) || 1);
    const maxHeight = Math.max(1, Number(layer.height) || 1);
    const lineHeightFactor = Number(style.lineHeight) || 1.2;
    const letterSpacing = Number(style.letterSpacing) || 0;
    let lines = [];
    let lineHeight = 0;

    for (;;) {
      ctx.font = `${style.fontWeight || 400} ${fontSize}px ${style.fontFamily || TYPEFACES.mono}`;
      lines = wrapText(ctx, layer.text, maxWidth, letterSpacing);
      lineHeight = fontSize * lineHeightFactor;
      const widths = lines.map(
        (line) =>
          ctx.measureText(line).width +
          Math.max(0, Array.from(line).length - 1) * letterSpacing,
      );
      const maxLines = Math.max(1, Number(style.maxLines) || Infinity);
      const fits =
        Math.max(0, ...widths) <= maxWidth + 0.5 &&
        lines.length * lineHeight <= maxHeight + 0.5 &&
        lines.length <= maxLines;
      if (fits || !style.autoFit || fontSize <= minFontSize) break;
      fontSize = Math.max(minFontSize, fontSize - 1);
    }

    ctx.font = `${style.fontWeight || 400} ${fontSize}px ${style.fontFamily || TYPEFACES.mono}`;
    const widths = lines.map(
      (line) =>
        ctx.measureText(line).width +
        Math.max(0, Array.from(line).length - 1) * letterSpacing,
    );
    const maxLines = Math.max(1, Number(style.maxLines) || Infinity);
    const overflow =
      Math.max(0, ...widths) > maxWidth + 0.5 ||
      lines.length * lineHeight > maxHeight + 0.5 ||
      lines.length > maxLines;
    return { lines, fontSize, lineHeight, widths, maxLines, overflow };
  }

  function getTextFitReport(ctx, layers) {
    return layers
      .filter((layer) => layer.visible && layer.type === "text")
      .map((layer) => ({
        id: layer.id,
        name: layer.name,
        ...measureTextLayout(ctx, layer),
      }))
      .filter((report) => report.overflow);
  }

  function resolveColor(tokenOrColor, palette, fallback) {
    if (!tokenOrColor) return fallback;
    return palette[tokenOrColor] || tokenOrColor || fallback;
  }

  function drawImage(ctx, state, layer) {
    const sourceId = layer.sourceId;
    const image =
      (sourceId && state.loadedImages && state.loadedImages[sourceId]) ||
      ((!sourceId || !state.primarySourceId || sourceId === state.primarySourceId) ? state.image : null);
    if (!image) return;
    const policy = state.materialPolicy || null;
    const firstImageLayer = (state.layers || []).find((item) => item.type === "image");
    const usePerFragment = !policy || policy.perFragmentTreatment === true;
    const materialLayer = usePerFragment ? layer : (firstImageLayer || layer);

    // Framing always belongs to the fragment instance, regardless of family.
    const fit = layer.imageFit || state.imageFit || "cover";
    let imageScale = Number(layer.imageScale) || 1;
    if (policy && policy.cropMustBeExplicit && fit === "contain") {
      imageScale = Math.min(1, imageScale);
    }
    const baseScale = fit === "contain"
      ? Math.min(layer.width / image.width, layer.height / image.height)
      : Math.max(layer.width / image.width, layer.height / image.height);
    const scale = baseScale * imageScale;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const drawX =
      layer.x + (layer.width - drawWidth) * (Number(layer.imageX ?? 50) / 100);
    const drawY =
      layer.y + (layer.height - drawHeight) * (Number(layer.imageY ?? 50) / 100);

    const requestedTreatment = materialLayer.imageTreatment || state.imageTreatment || "photo";
    const treatmentAllowed = !policy || policy.allowedImageTreatments.includes(requestedTreatment);
    const treatment = treatmentAllowed ? IMAGE_FILTERS[requestedTreatment] || "none" : "none";
    const contrastAllowed = !policy || policy.allowSourceContrast;
    const contrast = contrastAllowed
      ? 0.7 + Math.max(0, Math.min(1, Number(materialLayer.imageContrast ?? state.contrast ?? 1))) * 0.8
      : 1;
    const fragmentMaterial = materialLayer.fragmentMaterial || "source";
    const materialAllowed = !policy || policy.allowedFragmentMaterials.includes(fragmentMaterial);
    const activeMaterial = materialAllowed ? fragmentMaterial : "source";

    ctx.save();
    ctx.beginPath();
    ctx.rect(layer.x, layer.y, layer.width, layer.height);
    ctx.clip();
    const photocopyFilter = activeMaterial === "photocopy"
      ? "grayscale(1) contrast(1.55) brightness(1.04)"
      : "";
    ctx.filter = [treatment, photocopyFilter, `contrast(${contrast})`].filter(Boolean).join(" ");
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
    ctx.filter = "none";

    if (activeMaterial === "grain") {
      const seedText = String(layer.id || sourceId || "fragment");
      let hash = Number(state.seed) || 1;
      for (let i = 0; i < seedText.length; i++) hash = Math.imul(hash ^ seedText.charCodeAt(i), 16777619);
      const random = seededRandom(hash >>> 0);
      const strength = Math.max(0, Math.min(1, Number(materialLayer.fragmentMaterialStrength ?? 0.28)));
      const clipLeft = Math.max(layer.x, drawX);
      const clipTop = Math.max(layer.y, drawY);
      const clipRight = Math.min(layer.x + layer.width, drawX + drawWidth);
      const clipBottom = Math.min(layer.y + layer.height, drawY + drawHeight);
      if (clipRight > clipLeft && clipBottom > clipTop && strength > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipLeft, clipTop, clipRight - clipLeft, clipBottom - clipTop);
        ctx.clip();
        ctx.globalAlpha = ctx.globalAlpha * 0.34 * strength;
        ctx.fillStyle = "#111111";
        const amount = Math.round(160 + 1100 * strength * (layer.width * layer.height) / (WIDTH * HEIGHT));
        for (let i = 0; i < amount; i++) {
          const x = clipLeft + random() * (clipRight - clipLeft);
          const y = clipTop + random() * (clipBottom - clipTop);
          const dot = 0.35 + random() * 0.9;
          ctx.fillRect(x, y, dot, dot);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

function drawTexture(ctx, state, layer) {
    const random = seededRandom(Number(state.seed) + 91);
    const density = Math.max(0, Math.min(1, Number(state.density ?? 0.18)));
    const mode = state.texture || "none";
    const policy = state.materialPolicy || null;
    if (mode === "none" || density === 0) return;
    if (policy && !policy.allowedOverlayTextures.includes(mode)) return;
    ctx.save();
    ctx.globalAlpha = Number(layer.opacity ?? 0.18);
    ctx.strokeStyle = state.colors.accent;
    ctx.fillStyle = state.colors.ink;
    ctx.lineWidth = 1;
    if (mode === "grid") {
      const step = Math.max(16, 46 - density * 22);
      for (let x = 0; x <= WIDTH; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= HEIGHT; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
      }
    } else if (mode === "lines") {
      for (let i = 0; i < 10 + density * 18; i++) {
        const offset = i * 15;
        ctx.beginPath();
        ctx.ellipse(
          990,
          355,
          170 + offset,
          80 + offset * 0.55,
          -0.12,
          0.1,
          Math.PI * 1.95,
        );
        ctx.stroke();
      }
    } else if (mode === "grain") {
      const amount = Math.round(900 + 3200 * density);
      for (let i = 0; i < amount; i++) {
        const x = random() * WIDTH;
        const y = random() * HEIGHT;
        const size = 0.45 + random() * 1.15;
        ctx.globalAlpha =
          Number(layer.opacity ?? 0.18) * (0.25 + random() * 0.5);
        ctx.fillRect(x, y, size, size);
      }
    }
    ctx.restore();
  }

  function drawLayer(ctx, state, layer) {
    if (!layer.visible || layer.opacity <= 0) return;
    const style = layer.style || {};
    const palette = state.colors;
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    if (layer.rotation) {
      const centerX = layer.x + layer.width / 2;
      const centerY = layer.y + layer.height / 2;
      ctx.translate(centerX, centerY);
      ctx.rotate((layer.rotation * Math.PI) / 180);
      ctx.translate(-centerX, -centerY);
    }

    if (layer.type === "image") {
      drawImage(ctx, state, layer);
    } else if (layer.type === "placeholder") {
      ctx.strokeStyle = resolveColor(
        style.strokeToken,
        palette,
        palette.accent,
      );
      ctx.lineWidth = Number(style.strokeWidth) || 2;
      ctx.setLineDash(style.dash || [10, 12]);
      ctx.strokeRect(layer.x, layer.y, layer.width, layer.height);
      ctx.setLineDash([]);
      ctx.fillStyle = palette.muted;
      ctx.textAlign = "center";
      ctx.font = `500 16px ${TYPEFACES.mono}`;
      ctx.fillText(
        "ADD ARTWORK",
        layer.x + layer.width / 2,
        layer.y + layer.height / 2 - 6,
      );
      ctx.font = `400 11px ${TYPEFACES.mono}`;
      ctx.fillText(
        "DROP IMAGE HERE",
        layer.x + layer.width / 2,
        layer.y + layer.height / 2 + 19,
      );
    } else if (layer.type === "texture") {
      drawTexture(ctx, state, layer);
    } else if (layer.type === "text") {
      const fit = measureTextLayout(ctx, layer);
      ctx.beginPath();
      ctx.rect(layer.x, layer.y, layer.width, layer.height);
      ctx.clip();
      ctx.textBaseline = "top";
      ctx.textAlign = style.align || "left";
      ctx.fillStyle = resolveColor(
        style.colorToken || style.color,
        palette,
        palette.ink,
      );
      ctx.font = `${style.fontWeight || 400} ${fit.fontSize}px ${style.fontFamily || TYPEFACES.mono}`;
      ctx.letterSpacing = `${Number(style.letterSpacing) || 0}px`;
      fit.lines.forEach((line, index) => {
        const drawX =
          style.align === "center"
            ? layer.x + layer.width / 2
            : style.align === "right"
              ? layer.x + layer.width
              : layer.x;
        ctx.fillText(line, drawX, layer.y + index * fit.lineHeight);
      });
    } else if (layer.type === "ellipse") {
      ctx.beginPath();
      ctx.ellipse(
        layer.x + layer.width / 2,
        layer.y + layer.height / 2,
        Math.abs(layer.width / 2),
        Math.abs(layer.height / 2),
        0,
        0,
        Math.PI * 2,
      );
      const fill = resolveColor(style.themeToken || style.fill, palette, null);
      if (fill && fill !== "transparent") {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (style.stroke || style.strokeToken) {
        ctx.strokeStyle = resolveColor(
          style.strokeToken || style.stroke,
          palette,
          palette.accent,
        );
        ctx.lineWidth = Number(style.strokeWidth) || 1;
        ctx.stroke();
      }
    } else {
      const fill = resolveColor(style.themeToken || style.fill, palette, null);
      if (fill && fill !== "transparent") {
        ctx.fillStyle = fill;
        ctx.fillRect(layer.x, layer.y, layer.width, layer.height);
      }
      if (style.stroke || style.strokeToken) {
        ctx.strokeStyle = resolveColor(
          style.strokeToken || style.stroke,
          palette,
          palette.accent,
        );
        ctx.lineWidth = Number(style.strokeWidth) || 1;
        ctx.strokeRect(layer.x, layer.y, layer.width, layer.height);
      }
    }
    ctx.restore();
  }

  function render(canvas, state, options = {}) {
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / WIDTH, canvas.height / HEIGHT);
    state.colors =
      state.colors || PALETTES[state.palette] || PALETTES.unfixedNight;
    normalizeLayers(state.layers).forEach((layer) =>
      drawLayer(ctx, state, layer),
    );

    if (options.showGrid) {
      ctx.save();
      ctx.strokeStyle = "#ffffff20";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      for (let x = 0; x <= WIDTH; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
      }
      for (let y = 0; y <= HEIGHT; y += 80) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (options.snapGuides) {
      ctx.save();
      ctx.strokeStyle = "#e0d58b";
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 6]);
      if (options.snapGuides.x !== undefined) {
        ctx.beginPath();
        ctx.moveTo(options.snapGuides.x, 0);
        ctx.lineTo(options.snapGuides.x, HEIGHT);
        ctx.stroke();
      }
      if (options.snapGuides.y !== undefined) {
        ctx.beginPath();
        ctx.moveTo(0, options.snapGuides.y);
        ctx.lineTo(WIDTH, options.snapGuides.y);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (options.selectedLayerId) {
      const selected = state.layers.find(
        (layer) => layer.id === options.selectedLayerId && layer.visible,
      );
      if (selected) {
        ctx.save();
        ctx.strokeStyle = "#e0d58b";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(selected.x, selected.y, selected.width, selected.height);
        ctx.setLineDash([]);
        ctx.fillStyle = "#e0d58b";
        [
          [selected.x, selected.y],
          [selected.x + selected.width, selected.y],
          [selected.x, selected.y + selected.height],
          [selected.x + selected.width, selected.y + selected.height],
        ].forEach(([x, y]) => ctx.fillRect(x - 4, y - 4, 8, 8));
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function hitTest(layers, x, y) {
    for (let index = layers.length - 1; index >= 0; index--) {
      const layer = layers[index];
      if (
        !layer.visible ||
        layer.type === "texture" ||
        layer.id === "background"
      )
        continue;
      const inside =
        x >= layer.x &&
        x <= layer.x + layer.width &&
        y >= layer.y &&
        y <= layer.y + layer.height;
      if (!inside) continue;
      const outlineOnly =
        layer.type === "rect" &&
        layer.style &&
        layer.style.fill === "transparent" &&
        (layer.style.stroke || layer.style.strokeToken);
      if (outlineOnly) {
        const edge = Math.max(6, Number(layer.style.strokeWidth || 1) + 4);
        const nearEdge =
          x - layer.x <= edge ||
          layer.x + layer.width - x <= edge ||
          y - layer.y <= edge ||
          layer.y + layer.height - y <= edge;
        if (!nearEdge) continue;
      }
      return layer;
    }
    return null;
  }

  const API = {
    WIDTH,
    HEIGHT,
    TYPEFACES,
    TYPE_ROLES,
    TYPE_RHYTHMS,
    PALETTES,
    clone,
    seededRandom,
    makeLayer,
    createDefaultLayers,
    applyTypographySystem,
    normalizeLayers,
    graphemes,
    splitIntoWords,
    wrapText,
    measureTextLayout,
    getTextFitReport,
    hitTest,
    render,
  };
  globalThis.CoverRenderer = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
