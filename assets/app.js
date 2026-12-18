(() => {
  const $ = (id) => document.getElementById(id);
  const defaults = {
    title: "THE SHAPE OF SOUND",
    subtitle: "Notes on perception, texture and time",
    eyebrow: "ELI LAB / FIELD NOTES",
    marker: "001 — STUDY",
    titleScale: 1,
    imageScale: 1,
    imageX: 50,
    imageY: 50,
    layout: "editorial",
    alignment: "left",
    imageTreatment: "photo",
    texture: "grain",
    density: 0.45,
    palette: "graphite",
    accent: "#c8bca8",
    typeface: "mono",
    contrast: 0.75,
    seed: 4172,
    imageData: null,
  };
  let state = { ...defaults, image: null },
    history = [],
    future = [],
    showGuides = true;
  const preview = $("preview"),
    small = $("smallPreview");
  function snapshot() {
    const { image, ...plain } = state;
    return { ...plain };
  }
  function updateHistoryButtons() {
    $("undo").disabled = !history.length;
    $("redo").disabled = !future.length;
  }
  function pushHistory() {
    history.push(snapshot());
    if (history.length > 60) history.shift();
    future = [];
    updateHistoryButtons();
  }
  function hydrateImage(data) {
    return new Promise((resolve, reject) => {
      if (!data) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = data;
    });
  }
  function syncColors() {
    state.colors = { ...CoverRenderer.palettes[state.palette] };
    if (state.palette === "custom") state.colors.accent = state.accent;
  }
  function draw() {
    syncColors();
    CoverRenderer.render(preview, state);
    CoverRenderer.render(small, state);
    $("status").textContent = "RENDERED / SEED " + state.seed;
  }
  function setVal(id, value) {
    const el = $(id);
    if (el) el.value = value;
    const out = $(id + "Value");
    if (out)
      out.textContent =
        id === "titleScale" || id === "imageScale"
          ? Number(value).toFixed(2) + "×"
          : id === "imageX" || id === "imageY"
            ? value + "%"
            : Number(value).toFixed(2);
  }
  const bindings = {
    title: "title",
    subtitle: "subtitle",
    eyebrow: "eyebrow",
    marker: "marker",
    titleScale: "titleScale",
    imageScale: "imageScale",
    imageX: "imageX",
    imageY: "imageY",
    layout: "layout",
    alignment: "alignment",
    imageTreatment: "imageTreatment",
    texture: "texture",
    density: "density",
    palette: "palette",
    accent: "accent",
    typeface: "typeface",
    contrast: "contrast",
    seed: "seed",
  };
  Object.entries(bindings).forEach(([id, key]) =>
    $(id).addEventListener("input", (e) => {
      pushHistory();
      state[key] =
        e.target.type === "range" || e.target.type === "number"
          ? Number(e.target.value)
          : e.target.value;
      draw();
      setVal(id, state[key]);
    }),
  );
  function loadState(next) {
    state = { ...defaults, ...next, image: null };
    if (next.imageData)
      hydrateImage(next.imageData)
        .then((img) => {
          state.image = img;
          draw();
        })
        .catch(() => ($("status").textContent = "IMAGE COULD NOT BE LOADED"));
    Object.entries(bindings).forEach(([id, key]) => setVal(id, state[key]));
    draw();
  }
  $("imageInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    pushHistory();
    const reader = new FileReader();
    reader.onload = async () => {
      state.imageData = reader.result;
      state.image = await hydrateImage(reader.result);
      draw();
    };
    reader.readAsDataURL(file);
  });
  $("removeImage").onclick = () => {
    if (!state.image) return;
    pushHistory();
    state.image = null;
    state.imageData = null;
    draw();
  };
  $("fitImage").onclick = () => {
    pushHistory();
    state.imageScale = 1;
    state.imageX = 50;
    state.imageY = 50;
    setVal("imageScale", 1);
    setVal("imageX", 50);
    setVal("imageY", 50);
    draw();
  };
  $("randomise").onclick = () => {
    pushHistory();
    let x = (Number(state.seed) || 1) >>> 0;
    const r = () => {
        x = (x * 1664525 + 1013904223) >>> 0;
        return x / 4294967296;
      },
      pick = (a) => a[Math.floor(r() * a.length)];
    state.seed = Math.floor(r() * 999999) + 1;
    state.layout = pick([
      "editorial",
      "specimen",
      "monument",
      "split",
      "signal",
    ]);
    state.texture = pick(["grain", "grid", "lines", "none"]);
    state.alignment = pick(["left", "center", "right"]);
    state.density = Number((0.2 + r() * 0.72).toFixed(2));
    Object.entries(bindings).forEach(([id, key]) => setVal(id, state[key]));
    draw();
  };
  $("reset").onclick = () => {
    pushHistory();
    state = { ...defaults, image: null };
    Object.entries(bindings).forEach(([id, key]) => setVal(id, state[key]));
    draw();
  };
  $("undo").onclick = () => {
    if (!history.length) return;
    future.push(snapshot());
    loadState(history.pop());
    updateHistoryButtons();
  };
  $("redo").onclick = () => {
    if (!future.length) return;
    history.push(snapshot());
    loadState(future.pop());
    updateHistoryButtons();
  };
  $("toggleGuides").onclick = () => {
    showGuides = !showGuides;
    $("guides").hidden = !showGuides;
    $("toggleGuides").textContent = "Guides: " + (showGuides ? "on" : "off");
  };
  function download(blob, name) {
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $("saveProject").onclick = () =>
    download(
      new Blob([JSON.stringify(snapshot(), null, 2)], {
        type: "application/json",
      }),
      "eli-lab-cover-project.json",
    );
  $("loadProject").onclick = () => $("projectInput").click();
  $("projectInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        pushHistory();
        loadState(JSON.parse(reader.result));
      } catch {
        $("status").textContent = "INVALID PROJECT JSON";
      }
    };
    reader.readAsText(file);
  });
  $("export").onclick = () => {
    const out = document.createElement("canvas");
    out.width = 1280;
    out.height = 720;
    CoverRenderer.render(out, state);
    out.toBlob((blob) => {
      if (blob) download(blob, "eli-lab-cover.png");
    }, "image/png");
  };
  window.addEventListener("keydown", (e) => {
    const mod = /Mac|iPhone|iPad/.test(navigator.platform)
      ? e.metaKey
      : e.ctrlKey;
    if (mod && e.key.toLowerCase() === "z") {
      e.preventDefault();
      (e.shiftKey ? $("redo") : $("undo")).click();
    }
  });
  loadState(defaults);
  updateHistoryButtons();
})();
