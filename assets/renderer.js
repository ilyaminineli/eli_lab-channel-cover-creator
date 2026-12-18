(() => {
  "use strict";

  const WIDTH = 1280;
  const HEIGHT = 720;
  const TYPEFACES = {
    serif: 'Georgia, "Times New Roman", "Noto Serif JP", serif',
    mono: '"IBM Plex Mono", "Noto Sans Mono", ui-monospace, monospace',
    sans: 'Inter, "Noto Sans", "Noto Sans JP", Arial, sans-serif',
    condensed: '"Arial Narrow", "Roboto Condensed", Impact, sans-serif',
  };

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

    // Quiet chromatic geometry gives the dark palette depth without imposing a single motif.
    add("field-violet", "Violet field", "ellipse", {
      x: 930,
      y: -130,
      width: 540,
      height: 540,
      opacity: 0.12,
      style: { themeToken: "secondary" },
    });
    add("field-mineral", "Mineral field", "ellipse", {
      x: 1040,
      y: 395,
      width: 410,
      height: 410,
      opacity: 0.1,
      style: { themeToken: "tertiary" },
    });
    add("field-ochre", "Ochre field", "ellipse", {
      x: 670 + random() * 170,
      y: 510 + random() * 90,
      width: 210 + random() * 90,
      height: 210 + random() * 90,
      opacity: 0.055,
      style: { themeToken: "rust" },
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
      style: { strokeToken: "accent", strokeWidth: 2, dash: [10, 12] },
    };
    if (state.imageData) {
      add("image-source", "Source image", "image", imageLayerProperties);
    } else {
      add(
        "image-placeholder",
        "Image placeholder",
        "placeholder",
        imageLayerProperties,
      );
    }

    if (layout === "specimen") {
      add("specimen-label", "Image annotation", "text", {
        x: imageBox.x,
        y: 82,
        width: imageBox.width,
        height: 26,
        role: "annotation",
        text: "FIG. 01 / SOURCE IMAGE",
        style: {
          fontFamily: TYPEFACES.mono,
          fontSize: 14,
          minFontSize: 11,
          fontWeight: 400,
          colorToken: "muted",
          align: "left",
          lineHeight: 1.25,
          letterSpacing: 1.5,
        },
      });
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
              : { x: 92, y: 245, width: 585, height: 230 };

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
        fontFamily: TYPEFACES.mono,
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
        fontSize:
          (layout === "monument"
            ? 112
            : layout === "signal"
              ? 100
              : layout === "specimen"
                ? 86
                : layout === "split"
                  ? 72
                  : 88) * (state.titleScale || 1),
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
      x: titleBox.x,
      y: ruleY + 34,
      width: titleBox.width,
      height: 56,
      role: "subtitle",
      text: state.subtitle || "WITHOUT FAREWELL",
      style: {
        ...defaultTextStyle,
        fontFamily: TYPEFACES.serif,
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
        fontFamily: TYPEFACES.mono,
        fontSize: 14,
        minFontSize: 10,
        fontWeight: 400,
        colorToken: "muted",
        lineHeight: 1.2,
        letterSpacing: 0.35,
      },
    });
    add("marker", "Release marker", "text", {
      x: titleBox.x,
      y: 642,
      width: titleBox.width,
      height: 24,
      role: "marker",
      text: state.marker || "13 NOV 2026 / 03:13",
      style: {
        ...defaultTextStyle,
        fontFamily: TYPEFACES.mono,
        fontSize: 12,
        minFontSize: 9,
        fontWeight: 400,
        colorToken: "muted",
        lineHeight: 1.2,
        letterSpacing: 1.8,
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

  function splitIntoWords(text) {
    return String(text ?? "")
      .split("\n")
      .map((line) => ({
        tokens: /\s/.test(line) ? line.trim().split(/\s+/) : Array.from(line),
        joiner: /\s/.test(line) ? " " : "",
      }));
  }

  function wrapText(ctx, text, maxWidth, letterSpacing = 0) {
    const result = [];
    for (const segment of splitIntoWords(text)) {
      if (!segment.tokens.length || segment.tokens[0] === "") {
        result.push("");
        continue;
      }
      let line = "";
      for (const token of segment.tokens) {
        const candidate = line ? line + segment.joiner + token : token;
        const glyphs = Array.from(candidate).length;
        const width =
          ctx.measureText(candidate).width +
          Math.max(0, glyphs - 1) * letterSpacing;
        if (line && width > maxWidth) {
          result.push(line);
          line = token;
        } else {
          line = candidate;
        }
      }
      result.push(line);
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
      const fits =
        Math.max(0, ...widths) <= maxWidth + 0.5 &&
        lines.length * lineHeight <= maxHeight + 0.5;
      if (fits || !style.autoFit || fontSize <= minFontSize) break;
      fontSize = Math.max(minFontSize, fontSize - 1);
    }

    ctx.font = `${style.fontWeight || 400} ${fontSize}px ${style.fontFamily || TYPEFACES.mono}`;
    const widths = lines.map(
      (line) =>
        ctx.measureText(line).width +
        Math.max(0, Array.from(line).length - 1) * letterSpacing,
    );
    const overflow =
      Math.max(0, ...widths) > maxWidth + 0.5 ||
      lines.length * lineHeight > maxHeight + 0.5;
    return { lines, fontSize, lineHeight, widths, overflow };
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
    if (!state.image) return;
    const image = state.image;
    const scale =
      Math.max(layer.width / image.width, layer.height / image.height) *
      (Number(layer.imageScale) || 1);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const drawX =
      layer.x + (layer.width - drawWidth) * (Number(layer.imageX ?? 50) / 100);
    const drawY =
      layer.y +
      (layer.height - drawHeight) * (Number(layer.imageY ?? 50) / 100);
    ctx.save();
    ctx.beginPath();
    ctx.rect(layer.x, layer.y, layer.width, layer.height);
    ctx.clip();
    const treatment =
      IMAGE_FILTERS[layer.imageTreatment || state.imageTreatment] || "none";
    const contrast =
      0.7 + Math.max(0, Math.min(1, Number(state.contrast ?? 1))) * 0.8;
    ctx.filter = `${treatment} contrast(${contrast})`;
    ctx.drawImage(image, drawX, drawY, drawWidth, drawHeight);
    ctx.filter = "none";
    ctx.restore();
  }

  function drawTexture(ctx, state, layer) {
    const random = seededRandom(Number(state.seed) + 91);
    const density = Math.max(0, Math.min(1, Number(state.density ?? 0.18)));
    const mode = state.texture || "grain";
    if (mode === "none" || density === 0) return;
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
        "IMAGE / SOURCE FIELD",
        layer.x + layer.width / 2,
        layer.y + layer.height / 2 - 6,
      );
      ctx.font = `400 11px ${TYPEFACES.mono}`;
      ctx.fillText(
        "ADD IMAGE TO POPULATE",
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
    PALETTES,
    clone,
    seededRandom,
    makeLayer,
    createDefaultLayers,
    normalizeLayers,
    wrapText,
    measureTextLayout,
    getTextFitReport,
    hitTest,
    render,
  };
  globalThis.CoverRenderer = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
