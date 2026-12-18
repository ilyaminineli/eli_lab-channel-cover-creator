(() => {
  const W = 1280,
    H = 720;
  const palettes = {
    graphite: {
      bg: "#11110f",
      panel: "#1c1c19",
      ink: "#e8e5dc",
      muted: "#99958c",
      accent: "#c8bca8",
      secondary: "#716d64",
    },
    oxide: {
      bg: "#241b18",
      panel: "#382923",
      ink: "#f0e2d0",
      muted: "#baa99a",
      accent: "#d47b58",
      secondary: "#96634f",
    },
    ultramarine: {
      bg: "#171d36",
      panel: "#252d4c",
      ink: "#eee9db",
      muted: "#aab1c6",
      accent: "#91a6ff",
      secondary: "#5e6fba",
    },
    moss: {
      bg: "#20271f",
      panel: "#303c30",
      ink: "#e8e6d5",
      muted: "#b2b6a4",
      accent: "#c5d09a",
      secondary: "#697c65",
    },
    custom: {
      bg: "#11110f",
      panel: "#1c1c19",
      ink: "#e8e5dc",
      muted: "#99958c",
      accent: "#c8bca8",
      secondary: "#716d64",
    },
  };
  const seeded = (seed) => {
    let x = (Number(seed) || 1) >>> 0;
    return () => {
      x += 0x6d2b79f5;
      let t = x;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const filters = {
    photo: "none",
    mono: "grayscale(1) contrast(1.08)",
    duotone: "sepia(.65) saturate(.85) contrast(1.1)",
    invert: "grayscale(1) invert(1)",
  };
  function coverImage(ctx, s, x, y, w, h) {
    if (!s.image) return;
    const im = s.image,
      scale = Math.max(w / im.width, h / im.height) * s.imageScale,
      dw = im.width * scale,
      dh = im.height * scale,
      dx = x + ((w - dw) * s.imageX) / 100,
      dy = y + ((h - dh) * s.imageY) / 100;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.filter = filters[s.imageTreatment] || "none";
    ctx.drawImage(im, dx, dy, dw, dh);
    ctx.filter = "none";
    ctx.restore();
  }
  function texture(ctx, s, rng) {
    const d = s.density;
    if (s.texture === "none" || d === 0) return;
    ctx.save();
    ctx.globalAlpha = 0.08 + d * 0.12;
    ctx.strokeStyle = s.colors.accent;
    ctx.fillStyle = s.colors.accent;
    ctx.lineWidth = 1;
    if (s.texture === "grid") {
      let step = 34 - 14 * d;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }
    if (s.texture === "lines") {
      for (let i = 0; i < 22; i++) {
        ctx.beginPath();
        ctx.ellipse(
          920,
          360,
          180 + i * 16,
          75 + i * 9,
          Math.sin(i) * 0.2,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }
    if (s.texture === "grain") {
      for (let i = 0; i < 2200 * d; i++) {
        ctx.globalAlpha = rng() * 0.28;
        ctx.fillRect(rng() * W, rng() * H, 1.5, 1.5);
      }
    }
    ctx.restore();
  }
  function drawText(ctx, s, l) {
    const a = s.alignment,
      x = l.textX ?? (a === "right" ? W - 92 : a === "center" ? W / 2 : 92),
      family = {
        mono: '"IBM Plex Mono", "Courier New", monospace',
        sans: "Arial, Helvetica, sans-serif",
        serif: 'Georgia, "Times New Roman", serif',
        condensed: '"Arial Narrow", Impact, sans-serif',
      }[s.typeface],
      size = (l.titleSize || 104) * s.titleScale;
    ctx.textAlign =
      a === "center" ? "center" : a === "right" ? "right" : "left";
    ctx.fillStyle = s.colors.muted;
    ctx.font = `500 17px ${family}`;
    ctx.letterSpacing = "3px";
    ctx.fillText(s.eyebrow.toUpperCase(), x, l.eyebrowY || 132);
    ctx.fillStyle = s.colors.ink;
    ctx.font = `700 ${size}px ${family}`;
    ctx.letterSpacing = s.typeface === "mono" ? "-5px" : "-3px";
    const words = s.title.split(/\s+/),
      lines =
        words.length > 3
          ? [
              words.slice(0, Math.ceil(words.length / 2)).join(" "),
              words.slice(Math.ceil(words.length / 2)).join(" "),
            ]
          : [s.title];
    lines
      .slice(0, 3)
      .forEach((line, i) =>
        ctx.fillText(
          line,
          x,
          (l.titleY || 360) + i * size * 0.98,
          l.maxWidth || 990,
        ),
      );
    ctx.fillStyle = s.colors.accent;
    ctx.fillRect(l.ruleX ?? 92, l.ruleY || 494, l.ruleW || 94, 4);
    ctx.fillStyle = s.colors.muted;
    ctx.font = `400 22px ${family}`;
    ctx.letterSpacing = "0px";
    ctx.fillText(s.subtitle, x, l.subtitleY || 548, l.maxWidth || 990);
    ctx.font = `500 15px ${family}`;
    ctx.letterSpacing = "2px";
    ctx.fillText(s.marker.toUpperCase(), x, l.markerY || 650);
  }
  function render(canvas, s) {
    const ctx = canvas.getContext("2d"),
      rng = seeded(s.seed);
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(canvas.width / W, canvas.height / H);
    const c = s.colors;
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      const r = 90 + rng() * 230;
      ctx.fillStyle = i % 2 ? c.panel : c.secondary;
      ctx.globalAlpha = 0.09 + rng() * 0.08;
      ctx.beginPath();
      ctx.arc(1040 + rng() * 180, 90 + rng() * 530, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    let l = {};
    if (s.layout === "editorial") {
      coverImage(ctx, s, 690, 0, 590, H);
      ctx.fillStyle = c.bg;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(690, 0, 590, H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.panel;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(0, 0, 790, H);
      ctx.globalAlpha = 1;
      l = {
        textX: 92,
        titleY: 355,
        titleSize: 104,
        ruleX: 92,
        ruleY: 492,
        subtitleY: 548,
        markerY: 650,
        maxWidth: 720,
      };
    } else if (s.layout === "specimen") {
      coverImage(ctx, s, 760, 110, 410, 500);
      ctx.strokeStyle = c.accent;
      ctx.strokeRect(760, 110, 410, 500);
      ctx.fillStyle = c.muted;
      ctx.font = '14px "Courier New"';
      ctx.fillText("FIG. 01 / SOURCE IMAGE", 760, 88);
      l = {
        textX: 92,
        titleY: 360,
        titleSize: 91,
        ruleX: 92,
        ruleY: 500,
        subtitleY: 552,
        markerY: 650,
        maxWidth: 650,
      };
      ctx.strokeStyle = c.secondary;
      ctx.beginPath();
      ctx.moveTo(92, 190);
      ctx.lineTo(1188, 190);
      ctx.moveTo(92, 610);
      ctx.lineTo(1188, 610);
      ctx.stroke();
    } else if (s.layout === "monument") {
      coverImage(ctx, s, 0, 0, W, H);
      ctx.fillStyle = c.bg;
      ctx.globalAlpha = 0.62;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      l = {
        textX:
          s.alignment === "left"
            ? 92
            : s.alignment === "right"
              ? W - 92
              : W / 2,
        titleY: 365,
        titleSize: 140,
        ruleX: W / 2 - 72,
        ruleY: 495,
        ruleW: 144,
        subtitleY: 550,
        markerY: 650,
        maxWidth: 1120,
      };
    } else if (s.layout === "split") {
      ctx.fillStyle = c.panel;
      ctx.fillRect(0, 0, 470, H);
      coverImage(ctx, s, 470, 0, 810, H);
      ctx.fillStyle = c.bg;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(470, 0, 810, H);
      ctx.globalAlpha = 1;
      l = {
        textX: 92,
        titleY: 340,
        titleSize: 84,
        ruleX: 92,
        ruleY: 490,
        subtitleY: 545,
        markerY: 650,
        maxWidth: 330,
      };
    } else {
      coverImage(ctx, s, 0, 0, W, H);
      ctx.fillStyle = c.bg;
      ctx.globalAlpha = 0.52;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.accent;
      ctx.fillRect(0, 0, 18, H);
      ctx.fillRect(0, 0, W, 12);
      l = {
        textX: 92,
        titleY: 385,
        titleSize: 118,
        ruleX: 92,
        ruleY: 510,
        subtitleY: 564,
        markerY: 660,
        maxWidth: 1080,
      };
    }
    texture(ctx, s, rng);
    ctx.save();
    ctx.globalAlpha = s.contrast;
    drawText(ctx, s, l);
    ctx.restore();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = c.secondary;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.restore();
  }
  window.CoverRenderer = { render, palettes, W, H };
})();
