(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const DEFAULT_METADATA = {
    videoId: "rVqvWdMbQkU",
    url: "https://youtu.be/rVqvWdMbQkU",
    title: "さよならもなく — Without Farewell | Chis-A (知声) Original Song",
    description:
      "「さよならもなく」— 知声 (Chis-A) をボーカルに迎えた、日本語のオリジナル曲と実験的ミュージックビデオです。\n\n最後のメッセージ、既読のまま。雨ににじむ言葉、終電の窓に残る面影、帰り道に続く沈黙。誰かがいなくなったあと、さよならさえ交わせない夜を描いています。\n\n“Without Farewell” is an original Japanese song and experimental music video featuring 知声 (Chis-A), performed using VoiSona.\n\nA final message, left on read. Words dissolve in the rain; reflections linger in the last train's windows. A song about the silence that remains when someone disappears without a proper goodbye.\n\nCredits\nMusic / MV / Visual Art: Ilya Minin (Eli) / イリヤ・ミニン\nVocal: 知声 (Chis-A) — VoiSona\nSpecial Thanks: Takismana, Dynakyris, Hermann GMDA, TB-303\n\neli_lab — 2026",
    tags: [
      "Chis-A",
      "eli_lab",
      "Eli Minin",
      "Ilya Minin",
      "Japanese experimental music",
      "Japanese indie music",
      "Japanese music video",
      "Japanese original song",
      "Japanese vocal synth",
      "Sayounara mo Naku",
      "VoiSona",
      "VoiSona original song",
      "Without Farewell",
      "experimental music video",
      "experimental pop",
      "vocal synth",
      "さよならもなく",
      "さよならもなく MV",
      "さよならもなく オリジナル曲",
      "イリヤ・ミニン",
      "知声",
      "知声 オリジナル曲",
    ],
    channelTitle: "エリさん",
    publishedAt: "2026-11-13T11:30:07Z",
    duration: "3:13",
    thumbnail: "https://i.ytimg.com/vi/rVqvWdMbQkU/default.jpg",
    viewsAtImport: 281,
    likesAtImport: 19,
    commentsAtImport: 4,
    source: "Connected YouTube metadata",
    retrievedAt: "2026-12-18",
  };

  const DEFAULTS = {
    projectVersion: 3,
    title: "さよならもなく",
    subtitle: "WITHOUT FAREWELL",
    eyebrow: "eli_lab",
    creditLine: "知声 (Chis-A) · VoiSona / ORIGINAL SONG",
    titleScale: 1,
    imageScale: 1,
    imageFit: "cover",
    imageX: 50,
    imageY: 50,
    layout: "editorial",
    alignment: "left",
    imageTreatment: "photo",
    texture: "none",
    density: 0.18,
    palette: "unfixedNight",
    accent: "#d8d17d",
    titleTypeface: "serif",
    supportTypeface: "serif",
    metaTypeface: "mono",
    typeRhythm: "balanced",
    supportScale: 1,
    titleTrackingAdjust: 0,
    supportTrackingAdjust: 0,
    metaTrackingAdjust: 0,
    contrast: 1,
    seed: 4172,
    imageData: null,
    metadata: DEFAULT_METADATA,
  };

  let state = {
    ...DEFAULTS,
    familyProfile: CoverFamilies.createProjectModel("archive-plate"),
    metadata: { ...DEFAULT_METADATA },
    image: null,
    layers: [],
    selectedLayerId: "title",
  };
  let history = [];
  let future = [];
  let showGuides = true;
  let snapEnabled = true;
  let gridEnabled = false;
  let drag = null;
  let snapGuides = null;
  const preview = $("preview");
  const smallPreview = $("smallPreview");
  const bindings = {
    title: "title",
    subtitle: "subtitle",
    eyebrow: "eyebrow",
    creditLine: "creditLine",
    imageScale: "imageScale",
    imageFit: "imageFit",
    imageX: "imageX",
    imageY: "imageY",
    layout: "layout",
    alignment: "alignment",
    imageTreatment: "imageTreatment",
    texture: "texture",
    density: "density",
    palette: "palette",
    accent: "accent",
    titleTypeface: "titleTypeface",
    supportTypeface: "supportTypeface",
    metaTypeface: "metaTypeface",
    typeRhythm: "typeRhythm",
    contrast: "contrast",
    seed: "seed",
  };

  function snapshot() {
    const { image, colors, materialPolicy, ...serializable } = state;
    return CoverRenderer.clone(serializable);
  }

  function updateHistoryButtons() {
    $("undo").disabled = history.length === 0;
    $("redo").disabled = future.length === 0;
  }

  function pushHistory() {
    history.push(snapshot());
    if (history.length > 80) history.shift();
    future = [];
    updateHistoryButtons();
  }

  function hydrateImage(data) {
    return new Promise((resolve, reject) => {
      if (!data) return resolve(null);
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = data;
    });
  }

  function currentPalette() {
    const palette = {
      ...(CoverRenderer.PALETTES[state.palette] ||
        CoverRenderer.PALETTES.unfixedNight),
    };
    if (state.palette === "custom") palette.accent = state.accent;
    return palette;
  }

  function getLayer(id) {
    return state.layers.find((layer) => layer.id === id);
  }

  function getSelectedLayer() {
    return getLayer(state.selectedLayerId);
  }

  function setControlValue(id, value) {
    const element = $(id);
    if (element) element.value = value;
    const output = $(id + "Value");
    if (output) {
      if (id === "titleScale" || id === "imageScale")
        output.textContent = Number(value).toFixed(2) + "×";
      else if (id === "imageX" || id === "imageY")
        output.textContent = value + "%";
      else output.textContent = Number(value).toFixed(2);
    }
  }

  function syncEditorialText() {
    const pairs = {
      title: "title",
      subtitle: "subtitle",
      eyebrow: "eyebrow",
      creditLine: "creditLine",
    };
    Object.entries(pairs).forEach(([field, id]) => {
      const layer = getLayer(id);
      if (layer) layer.text = state[field];
    });
    CoverRenderer.applyTypographySystem(state, state.layers);
    const imageLayer =
      getLayer("image-source") || getLayer("image-placeholder");
    if (imageLayer) {
      imageLayer.imageScale = state.imageScale;
      imageLayer.imageX = state.imageX;
      imageLayer.imageY = state.imageY;
      imageLayer.imageTreatment = state.imageTreatment;
      imageLayer.imageContrast = state.contrast;
      imageLayer.imageFit = state.imageFit || "cover";
    }
  }

  function syncThemeTokens() {
    state.layers.forEach((layer) => {
      const style = layer.style || {};
      if (layer.id === "background") style.themeToken = "bg";
      if (layer.id === "edge-frame") style.strokeToken = "secondary";
      if (layer.id === "accent-rule") style.themeToken = "accent";
      layer.style = style;
    });
  }

  function updateFamilyPanel() {
    const model = CoverFamilies.normalizeProjectModel(state.familyProfile, "archive-plate");
    state.familyProfile = model;
    const active = CoverFamilies.getProfile(model, model.primaryFamily);
    $("familyPrimary").value = model.primaryFamily;
    $("familySecondary").value = model.secondaryFamily || "none";
    $("familySummary").textContent = active.thesis;
    $("familyVersion").textContent = "PROFILE " + active.profileVersion + " / " + active.id.toUpperCase();
    $("familyRationale").value = active.rationale || "";
    $("familyIntent").value = model.hybridNote || model.projectNotes || "";
    $("familyMaterialOverride").checked = state.familyMaterialOverride === true;
    const reasonEditor = $("familyMaterialOverrideReason");
    if (document.activeElement !== reasonEditor) reasonEditor.value = state.familyMaterialOverrideReason || "";
    const editor = $("familyProfileJson");
    if (document.activeElement !== editor) editor.value = JSON.stringify(active, null, 2);
  }

  function updateMaterialControls() {
    const policy = CoverFamilies.getEffectiveMaterialPolicy(
      state.familyProfile,
      state.familyMaterialOverride,
      state.familyMaterialOverrideReason,
    );
    state.materialPolicy = policy;
    const imageLayer = getLayer("image-source") || getLayer("image-placeholder");
    const sourceRecord = imageLayer && imageLayer.sourceRecord;
    const setAllowedOptions = (id, allowed) => {
      const select = $(id);
      Array.from(select.options).forEach((option) => {
        option.disabled = option.value !== "none" && !allowed.includes(option.value);
      });
    };
    setAllowedOptions("imageTreatment", policy.allowedImageTreatments);
    setAllowedOptions("texture", policy.allowedOverlayTextures);
    setAllowedOptions("imageFit", policy.allowedImageFits);

    const hasImage = Boolean(state.imageData && imageLayer && imageLayer.type === "image");
    $("imageTreatment").disabled = !hasImage;
    $("imageFit").disabled = !hasImage || policy.allowedImageFits.length < 2;
    $("imageScale").disabled = !hasImage || (policy.cropMustBeExplicit && state.imageFit === "contain");
    $("imageX").disabled = !hasImage;
    $("imageY").disabled = !hasImage;
    $("contrast").disabled = !hasImage || !policy.allowSourceContrast;
    $("texture").disabled = policy.allowedOverlayTextures.filter((item) => item !== "none").length === 0;

    const requestedTreatment = state.imageTreatment || "photo";
    const treatmentBlocked = hasImage && !policy.allowedImageTreatments.includes(requestedTreatment);
    $("imageTreatmentHint").textContent = treatmentBlocked
      ? requestedTreatment.toUpperCase() + " is suspended by the active family rule. The original source is rendered unchanged; the saved selection is retained."
      : "Image treatment is a reversible renderer filter; the imported source bytes are never rewritten.";
    $("contrastHint").textContent = policy.allowSourceContrast
      ? "Contrast is applied at render time and never baked into the uploaded source."
      : "Contrast is locked by the active family policy. The original source contrast is preserved.";
    $("textureHint").textContent = policy.allowedOverlayTextures.some((item) => item !== "none")
      ? "Available overlays are explicit, reversible canvas treatments."
      : policy.globalTextureExplanation;
    $("imageFitHint").textContent = policy.cropMustBeExplicit
      ? "Document recommends " + policy.recommendedImageFit + ". Choose Crop to frame explicitly before increasing scale; Fit entire source remains uncropped."
      : "Fit entire source preserves the full image. Crop to frame clips only the display viewport; the original remains embedded.";

    $("familyMaterialPolicySummary").textContent = policy.overrideActive
      ? "MATERIAL OVERRIDE ACTIVE / " + policy.families.join(" + ") + " / reason recorded."
      : policy.overrideNeedsReason
        ? "OVERRIDE REQUESTED BUT INACTIVE / enter a reason of at least 8 characters."
        : "ACTIVE SOURCE RULES / " + policy.families.join(" + ") + " / restrictions combine by intersection.";

    const kindSelect = $("sourceKind");
    Array.from(kindSelect.options).forEach((option) => {
      option.disabled = option.value !== "unclassified" && !policy.allowedSourceKinds.includes(option.value);
    });
    kindSelect.disabled = !hasImage;
    $("sourceNote").disabled = !hasImage;
    if (sourceRecord) {
      kindSelect.value = sourceRecord.kind || "unclassified";
      const name = sourceRecord.fileName || "Filename not recorded (legacy project)";
      const dimensions = sourceRecord.width && sourceRecord.height
        ? sourceRecord.width + " × " + sourceRecord.height + " px"
        : "dimensions unavailable";
      const bytes = sourceRecord.byteSize
        ? (sourceRecord.byteSize / 1024).toFixed(1) + " KiB"
        : "file size unavailable";
      $("sourceIntegrity").textContent =
        "ORIGINAL EMBEDDED / " + name + " / " + dimensions + " / " + bytes +
        " / " + (sourceRecord.provenanceStatus || "provenance unrecorded") +
        ". Renderer treatments remain reversible.";
      $("sourceNote").value = sourceRecord.sourceNote || "";
      const kindBlocked = sourceRecord.kind !== "unclassified" &&
        !policy.allowedSourceKinds.includes(sourceRecord.kind);
      $("sourceKindHint").textContent = kindBlocked
        ? "Declared source kind is outside the active family combination. The record is retained; classify it differently only when accurate, or document a material override."
        : sourceRecord.kind === "unclassified"
          ? "Source kind is not inferred. Select the accurate category and add provenance/context below."
          : "Source kind is creator-declared metadata, not an automatic image classifier.";
    } else {
      $("sourceIntegrity").textContent = "NO SOURCE IMAGE / upload artwork to create a retained source record.";
      $("sourceNote").value = "";
      $("sourceKindHint").textContent = "No source has been imported.";
    }
  }

  function render() {
    updateFamilyPanel();
    updateMaterialControls();
    state.colors = currentPalette();
    state.layers = CoverRenderer.normalizeLayers(state.layers);
    syncEditorialText();
    syncThemeTokens();
    CoverRenderer.render(preview, state, {
      selectedLayerId: state.selectedLayerId,
      showGrid: gridEnabled,
      snapGuides,
    });
    CoverRenderer.render(smallPreview, state);
    updateLayerList();
    updateInspector();
    updateFitWarnings();
    $("status").textContent =
      `RENDERED / ${state.layers.length} OBJECTS / SEED ${state.seed}`;
  }

  function updateLayerList() {
    const container = $("layerList");
    container.replaceChildren();
    [...state.layers].reverse().forEach((layer) => {
      const row = document.createElement("div");
      row.className =
        "layer-row" +
        (layer.id === state.selectedLayerId ? " is-selected" : "");
      const select = document.createElement("button");
      select.type = "button";
      select.className = "layer-select";
      select.textContent = layer.name;
      select.disabled = layer.id === "background";
      select.addEventListener("click", () => selectLayer(layer.id));
      const flags = document.createElement("span");
      flags.className = "layer-flags";
      flags.textContent =
        `${layer.visible ? "" : "H"}${layer.locked ? "L" : ""}` || "·";
      row.append(select, flags);
      container.append(row);
    });
  }

  function updateInspector() {
    const layer = getSelectedLayer();
    const hasSelection = Boolean(layer);
    $("selectedLayerName").textContent = layer
      ? `${layer.name}${layer.locked ? " / LOCKED" : ""}`
      : "Select an object on the canvas.";
    ["layerX", "layerY", "layerW", "layerH"].forEach((id, index) => {
      const field = ["x", "y", "width", "height"][index];
      const input = $(id);
      input.disabled =
        !hasSelection || layer.locked || layer.editable === false;
      input.value = hasSelection ? Math.round(layer[field]) : "";
    });
    $("layerUp").disabled = !hasSelection || layer.locked;
    $("layerDown").disabled = !hasSelection || layer.locked;
    $("toggleLayerVisibility").disabled = !hasSelection;
    $("toggleLayerLock").disabled = !hasSelection;
    $("toggleLayerVisibility").textContent =
      layer && layer.visible ? "Hide layer" : "Show layer";
    $("toggleLayerLock").textContent =
      layer && layer.locked ? "Unlock layer" : "Lock layer";
  }

  function updateFitWarnings() {
    const context = preview.getContext("2d");
    const problems = CoverRenderer.getTextFitReport(context, state.layers);
    const warning = $("fitWarning");
    if (problems.length) {
      warning.classList.add("has-warning");
      warning.textContent =
        "TEXT OVERFLOW: " + problems.map((item) => item.name).join(", ");
    } else {
      warning.classList.remove("has-warning");
      warning.textContent = "TEXT FIT: OK";
    }
  }

  function selectLayer(id) {
    state.selectedLayerId = id;
    render();
    preview.focus({ preventScroll: true });
  }

  function buildNewLayout() {
    const next = CoverRenderer.createDefaultLayers(state);
    state.layers = next;
    state.selectedLayerId = "title";
    render();
  }

  function migrateProject(project) {
    const migrated = { ...DEFAULTS, ...project };
    migrated.metadata = { ...DEFAULT_METADATA, ...(project.metadata || {}) };
    migrated.familyProfile = CoverFamilies.normalizeProjectModel(
      project.familyProfile,
      project.familyId || "archive-plate",
    );
    migrated.imageFit = project.imageFit || "cover";
    const legacyMaterialChoice = project.familyMaterialOverride === undefined && (
      (project.texture && project.texture !== "none") ||
      (project.imageTreatment && project.imageTreatment !== "photo") ||
      (Number(project.contrast ?? 1) !== 1)
    );
    migrated.familyMaterialOverride = project.familyMaterialOverride === true || Boolean(legacyMaterialChoice);
    migrated.familyMaterialOverrideReason = project.familyMaterialOverrideReason ||
      (legacyMaterialChoice ? "Preserved legacy material choices; review against current family rules." : "");
    migrated.titleTypeface =
      project.titleTypeface || project.typeface || DEFAULTS.titleTypeface;
    migrated.supportTypeface =
      project.supportTypeface || DEFAULTS.supportTypeface;
    migrated.metaTypeface = project.metaTypeface || DEFAULTS.metaTypeface;
    migrated.typeRhythm = project.typeRhythm || DEFAULTS.typeRhythm;
    migrated.supportScale = Number(project.supportScale ?? DEFAULTS.supportScale);
    migrated.titleTrackingAdjust = Number(project.titleTrackingAdjust || 0);
    migrated.supportTrackingAdjust = Number(project.supportTrackingAdjust || 0);
    migrated.metaTrackingAdjust = Number(project.metaTrackingAdjust || 0);
    delete migrated.typeface;
    if (!Array.isArray(migrated.layers) || !migrated.layers.length) {
      migrated.layers = CoverRenderer.createDefaultLayers(migrated);
    }
    migrated.layers = CoverRenderer.normalizeLayers(migrated.layers);
    const migratedImageLayer = migrated.layers.find((layer) =>
      ["image-source", "image-placeholder"].includes(layer.id),
    );
    if (migratedImageLayer && !migratedImageLayer.sourceRecord) {
      migratedImageLayer.sourceRecord = CoverFamilies.createSourceRecord({
        kind: "unclassified",
        provenanceStatus: "unrecorded-legacy",
      });
    }
    migrated.layers = migrated.layers.filter(
      (layer) => !["marker", "specimen-label"].includes(layer.id),
    );
    migrated.layers.forEach((layer) => {
      if (["image-source", "image-placeholder"].includes(layer.id))
        layer.name = "Artwork";
    });
    delete migrated.marker;
    if (!migrated.layers.some((layer) => layer.id === "title")) {
      migrated.layers = CoverRenderer.createDefaultLayers(migrated);
    }
    // M1 migration preserves legacy user layouts instead of replacing them.
    // Add missing editorial layers one by one, keeping IDs deterministic.
    const defaults = CoverRenderer.createDefaultLayers(migrated);
    const existing = new Set(migrated.layers.map((layer) => layer.id));
    defaults.forEach((layer) => {
      if (!existing.has(layer.id) && ["creditLine"].includes(layer.id))
        migrated.layers.push(layer);
    });
    return migrated;
  }

  async function loadState(project) {
    const migrated = migrateProject(project);
    state = { ...migrated, image: null };
    if (state.imageData) {
      try {
        state.image = await hydrateImage(state.imageData);
        const placeholder = state.layers.find(
          (layer) => layer.id === "image-placeholder",
        );
        const source = state.layers.find(
          (layer) => layer.id === "image-source",
        );
        if (placeholder) {
          placeholder.id = "image-source";
          placeholder.name = "Artwork";
          placeholder.type = "image";
        }
        if (source) source.type = "image";
        const activeSource = source || placeholder;
        if (activeSource) {
          const previous = activeSource.sourceRecord || {};
          activeSource.sourceRecord = CoverFamilies.createSourceRecord({
            ...previous,
            width: state.image.width,
            height: state.image.height,
            provenanceStatus: previous.provenanceStatus || "unrecorded-legacy",
          });
        }
      } catch {
        $("status").textContent = "IMAGE COULD NOT BE LOADED — RELINK SOURCE";
      }
    } else {
      state.layers.forEach((layer) => {
        if (layer.id === "image-source") {
          layer.id = "image-placeholder";
          layer.name = "Image placeholder";
          layer.type = "placeholder";
        }
      });
    }
    Object.entries(bindings).forEach(([id, key]) =>
      setControlValue(id, state[key]),
    );
    renderMetadata();
    render();
    updateHistoryButtons();
  }

  function renderMetadata() {
    const metadata = state.metadata || DEFAULT_METADATA;
    $("sourceTitle").textContent = metadata.title || "Untitled source video";
    $("sourceInfo").textContent = [
      metadata.channelTitle,
      metadata.publishedAt
        ? new Date(metadata.publishedAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })
        : null,
      metadata.duration,
    ]
      .filter(Boolean)
      .join(" · ");
    $("sourceLink").href =
      metadata.url ||
      `https://www.youtube.com/watch?v=${metadata.videoId || ""}`;
    $("sourceDescription").textContent =
      metadata.description || "No description imported.";
    $("sourceTags").textContent = Array.isArray(metadata.tags)
      ? metadata.tags.join(" · ")
      : "No tags imported.";
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function setGeometry(layer, field, value) {
    const numeric = Number(value);
    if (
      !layer ||
      layer.locked ||
      layer.editable === false ||
      !Number.isFinite(numeric)
    )
      return;
    pushHistory();
    if (field === "width" || field === "height")
      layer[field] = Math.max(8, numeric);
    else
      layer[field] = clamp(
        numeric,
        field === "x" ? -layer.width + 12 : -layer.height + 12,
        field === "x" ? CoverRenderer.WIDTH - 12 : CoverRenderer.HEIGHT - 12,
      );
    render();
  }

  function alignSelected(mode) {
    const layer = getSelectedLayer();
    if (!layer || layer.locked || layer.editable === false) return;
    pushHistory();
    if (mode === "left") layer.x = 32;
    if (mode === "centerX") layer.x = (CoverRenderer.WIDTH - layer.width) / 2;
    if (mode === "right") layer.x = CoverRenderer.WIDTH - layer.width - 32;
    if (mode === "centerY") layer.y = (CoverRenderer.HEIGHT - layer.height) / 2;
    layer.x = clamp(layer.x, -layer.width + 12, CoverRenderer.WIDTH - 12);
    layer.y = clamp(layer.y, -layer.height + 12, CoverRenderer.HEIGHT - 12);
    render();
  }

  function reorderSelected(direction) {
    const layer = getSelectedLayer();
    if (!layer || layer.locked) return;
    const index = state.layers.findIndex((item) => item.id === layer.id);
    const nextIndex = clamp(index + direction, 0, state.layers.length - 1);
    if (index === nextIndex) return;
    pushHistory();
    state.layers.splice(index, 1);
    state.layers.splice(nextIndex, 0, layer);
    render();
  }

  function canvasPoint(event) {
    const rect = preview.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (CoverRenderer.WIDTH / rect.width),
      y: (event.clientY - rect.top) * (CoverRenderer.HEIGHT / rect.height),
    };
  }

  function findSnap(layer, proposedX, proposedY) {
    if (!snapEnabled) return { x: proposedX, y: proposedY, guides: null };
    const threshold = 8;
    const grid = 20;
    const candidatesX = [
      {
        value: Math.round(proposedX / grid) * grid,
        guide: Math.round(proposedX / grid) * grid,
      },
    ];
    const candidatesY = [
      {
        value: Math.round(proposedY / grid) * grid,
        guide: Math.round(proposedY / grid) * grid,
      },
    ];
    state.layers.forEach((other) => {
      if (
        other.id === layer.id ||
        !other.visible ||
        other.editable === false ||
        other.type === "texture"
      )
        return;
      const xEdges = [
        other.x,
        other.x + other.width,
        other.x + other.width / 2,
      ];
      const yEdges = [
        other.y,
        other.y + other.height,
        other.y + other.height / 2,
      ];
      const ownX = [0, layer.width / 2, layer.width];
      const ownY = [0, layer.height / 2, layer.height];
      xEdges.forEach((edge) =>
        ownX.forEach((offset) =>
          candidatesX.push({ value: edge - offset, guide: edge }),
        ),
      );
      yEdges.forEach((edge) =>
        ownY.forEach((offset) =>
          candidatesY.push({ value: edge - offset, guide: edge }),
        ),
      );
    });
    const nearest = (current, candidates) =>
      candidates
        .map((candidate) => ({
          ...candidate,
          distance: Math.abs(candidate.value - current),
        }))
        .filter((candidate) => candidate.distance <= threshold)
        .sort((a, b) => a.distance - b.distance)[0];
    const snapX = nearest(proposedX, candidatesX);
    const snapY = nearest(proposedY, candidatesY);
    return {
      x: snapX ? snapX.value : proposedX,
      y: snapY ? snapY.value : proposedY,
      guides: {
        ...(snapX ? { x: snapX.guide } : {}),
        ...(snapY ? { y: snapY.guide } : {}),
      },
    };
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    const point = canvasPoint(event);
    const hit = CoverRenderer.hitTest(state.layers, point.x, point.y);
    if (!hit) {
      state.selectedLayerId = null;
      render();
      return;
    }
    state.selectedLayerId = hit.id;
    if (!hit.locked && hit.editable !== false && hit.type !== "texture") {
      drag = {
        id: hit.id,
        startX: point.x,
        startY: point.y,
        layerX: hit.x,
        layerY: hit.y,
        moved: false,
        before: snapshot(),
      };
      preview.setPointerCapture(event.pointerId);
    }
    render();
  }

  function onPointerMove(event) {
    if (!drag) return;
    const layer = getLayer(drag.id);
    if (!layer) return;
    const point = canvasPoint(event);
    const rawX = drag.layerX + point.x - drag.startX;
    const rawY = drag.layerY + point.y - drag.startY;
    const snapped = findSnap(layer, rawX, rawY);
    layer.x = clamp(snapped.x, -layer.width + 12, CoverRenderer.WIDTH - 12);
    layer.y = clamp(snapped.y, -layer.height + 12, CoverRenderer.HEIGHT - 12);
    snapGuides = snapped.guides;
    drag.moved =
      drag.moved ||
      Math.abs(point.x - drag.startX) + Math.abs(point.y - drag.startY) > 1;
    render();
  }

  function onPointerUp() {
    if (!drag) return;
    const moved = drag.moved;
    const before = drag.before;
    drag = null;
    snapGuides = null;
    if (moved) {
      history.push(before);
      if (history.length > 80) history.shift();
      future = [];
      updateHistoryButtons();
    }
    render();
  }

  function nudgeSelected(dx, dy) {
    const layer = getSelectedLayer();
    if (!layer || layer.locked || layer.editable === false) return;
    pushHistory();
    layer.x = clamp(layer.x + dx, -layer.width + 12, CoverRenderer.WIDTH - 12);
    layer.y = clamp(
      layer.y + dy,
      -layer.height + 12,
      CoverRenderer.HEIGHT - 12,
    );
    render();
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function applyImage(dataUrl, file = null) {
    state.imageData = dataUrl;
    return hydrateImage(dataUrl).then((image) => {
      state.image = image;
      let imageLayer = getLayer("image-source");
      const placeholder = getLayer("image-placeholder");
      if (placeholder) {
        placeholder.id = "image-source";
        placeholder.name = "Artwork";
        placeholder.type = "image";
        imageLayer = placeholder;
      } else if (!imageLayer) {
        imageLayer = CoverRenderer.makeLayer(
          "image-source",
          "Artwork",
          "image",
          { x: 748, y: 150, width: 430, height: 430 },
        );
        state.layers.push(imageLayer);
      }
      imageLayer.imageScale = state.imageScale;
      imageLayer.imageX = state.imageX;
      imageLayer.imageY = state.imageY;
      imageLayer.imageTreatment = state.imageTreatment;
      imageLayer.imageContrast = state.contrast;
      imageLayer.imageFit = state.imageFit || "cover";
      imageLayer.sourceRecord = CoverFamilies.createSourceRecord({
        kind: "unclassified",
        fileName: file && file.name,
        mimeType: file && file.type,
        byteSize: file && file.size,
        lastModified: file && file.lastModified,
        width: image.width,
        height: image.height,
        provenanceStatus: file ? "file-metadata-recorded" : "provenance-unrecorded",
      });
      render();
    });
  }

  function removeImage() {
    if (!state.imageData && !state.image) return;
    pushHistory();
    state.imageData = null;
    state.image = null;
    const imageLayer = getLayer("image-source");
    if (imageLayer) {
      delete imageLayer.sourceRecord;
      imageLayer.type = "placeholder";
      imageLayer.id = "image-placeholder";
      imageLayer.name = "Image placeholder";
      imageLayer.style = {
        ...(imageLayer.style || {}),
        strokeToken: "accent",
        strokeWidth: 2,
        dash: [10, 12],
      };
    }
    if (state.selectedLayerId === "image-source")
      state.selectedLayerId = "image-placeholder";
    render();
  }

  let variationCandidates = [];
  async function generateVariationSet() {
    if ($("variationScope").value === "image" && !state.imageData) {
      $("variationGallery").hidden = true;
      $("variationResults").replaceChildren();
      $("status").textContent = "ADD AN IMAGE TO VARY IMAGE TREATMENT";
      return;
    }
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const metricsCanvas = document.createElement("canvas");
    const metricsContext = metricsCanvas.getContext("2d");
    variationCandidates = CoverVariation.generateCandidates(state, {
      count: Number($("variationCount").value || 6),
      mode: $("variationMode").value,
      scope: $("variationScope").value,
      strength: Number($("variationStrength").value || 0.45),
      context: metricsContext,
    });
    const container = $("variationResults");
    container.replaceChildren();
    $("variationGallery").hidden = false;
    variationCandidates.forEach((candidate, index) => {
      const card = document.createElement("article");
      card.className = "variation-card";
      const canvas = document.createElement("canvas");
      canvas.width = 320; canvas.height = 180;
      canvas.setAttribute("aria-label", `Variation ${index + 1} preview`);
      const previewState = {
        ...candidate.state, image: state.image,
        colors: { ...(CoverRenderer.PALETTES[candidate.state.palette] || CoverRenderer.PALETTES.unfixedNight) },
      };
      CoverRenderer.render(canvas, previewState);
      const heading = document.createElement("h3");
      heading.textContent = "RANK " + String(candidate.rank).padStart(2, "0") + " / " + candidate.evaluation.overall + " POINTS";
      const summary = document.createElement("p");
      const evaluation = candidate.evaluation;
      summary.textContent =
        "QUALITY " + evaluation.quality +
        " / DISTINCT " + evaluation.distinctiveness +
        " / FIT " + evaluation.fit +
        " / HIERARCHY " + evaluation.hierarchy +
        " / SPACING " + evaluation.spacing +
        " · " + evaluation.notes.join(" · ");
      const apply = document.createElement("button");
      apply.type = "button"; apply.className = "button secondary";
      apply.textContent = "Use this variation";
      apply.addEventListener("click", () => applyVariation(candidate));
      card.append(canvas, heading, summary, apply);
      container.append(card);
    });
    $("status").textContent = `GENERATED / ${variationCandidates.length} CANDIDATES / SEED ${state.seed}`;
  }
  function applyVariation(candidate) {
    if (!candidate || !candidate.state) return;
    pushHistory();
    const image = state.image, imageData = state.imageData, metadata = state.metadata;
    state = { ...candidate.state, image, imageData, metadata, selectedLayerId: "title" };
    delete state.marker;
    state.colors = currentPalette();
    Object.entries(bindings).forEach(([id, key]) => setControlValue(id, state[key]));
    render();
    $("status").textContent = `VARIATION APPLIED / SEED ${state.seed}`;
  }

  function bindControls() {
    Object.entries(bindings).forEach(([id, key]) => {
      $(id).addEventListener("input", (event) => {
        pushHistory();
        const numeric =
          event.target.type === "range" || event.target.type === "number";
        state[key] = numeric ? Number(event.target.value) : event.target.value;
        if (key === "layout") {
          // Keep the chosen layout as an explicit action; do not silently discard edited layers.
        }
        render();
        setControlValue(id, state[key]);
      });
    });

    $("familyMaterialOverride").addEventListener("change", (event) => {
      pushHistory();
      state.familyMaterialOverride = event.target.checked;
      render();
    });
    $("familyMaterialOverrideReason").addEventListener("change", (event) => {
      pushHistory();
      state.familyMaterialOverrideReason = event.target.value;
      render();
    });
    $("sourceKind").addEventListener("change", (event) => {
      const imageLayer = getLayer("image-source");
      if (!imageLayer || !imageLayer.sourceRecord) return;
      const policy = CoverFamilies.getEffectiveMaterialPolicy(
        state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
      );
      if (!CoverFamilies.validateSourceKind(event.target.value, policy)) {
        render();
        $("status").textContent = "SOURCE KIND NOT ACCEPTED / use a supported family category or a documented override.";
        return;
      }
      pushHistory();
      imageLayer.sourceRecord = { ...imageLayer.sourceRecord, kind: event.target.value };
      render();
    });
    $("sourceNote").addEventListener("change", (event) => {
      const imageLayer = getLayer("image-source");
      if (!imageLayer || !imageLayer.sourceRecord) return;
      pushHistory();
      imageLayer.sourceRecord = { ...imageLayer.sourceRecord, sourceNote: event.target.value };
      render();
    });

    $("familyPrimary").addEventListener("change", (event) => {
      const nextFamily = event.target.value;
      if (!CoverFamilies.FAMILY_IDS.includes(nextFamily)) return;
      pushHistory();
      state.familyProfile = CoverFamilies.setPrimaryFamily(state.familyProfile, nextFamily);
      render();
      $("status").textContent = "FAMILY SELECTED / " + CoverFamilies.getProfile(state.familyProfile, nextFamily).name;
    });
    $("familySecondary").addEventListener("change", (event) => {
      pushHistory();
      state.familyProfile = CoverFamilies.setSecondaryFamily(state.familyProfile, event.target.value);
      render();
      $("status").textContent = state.familyProfile.secondaryFamily
        ? "HYBRID LOGIC / " + state.familyProfile.primaryFamily + " + " + state.familyProfile.secondaryFamily
        : "PRIMARY FAMILY / " + state.familyProfile.primaryFamily;
    });
    $("familyRationale").addEventListener("change", (event) => {
      const id = state.familyProfile.primaryFamily;
      pushHistory();
      state.familyProfile = CoverFamilies.updateProfile(state.familyProfile, id, { rationale: event.target.value });
      render();
    });
    $("familyIntent").addEventListener("change", (event) => {
      pushHistory();
      const note = event.target.value;
      state.familyProfile = {
        ...state.familyProfile,
        hybridNote: state.familyProfile.secondaryFamily ? note : "",
        projectNotes: state.familyProfile.secondaryFamily ? state.familyProfile.projectNotes : note,
      };
      render();
    });
    $("applyFamilyProfile").addEventListener("click", () => {
      try {
        const parsed = JSON.parse($("familyProfileJson").value);
        const id = state.familyProfile.primaryFamily;
        const validated = CoverFamilies.replaceProfile(state.familyProfile, id, parsed);
        pushHistory();
        state.familyProfile = validated;
        render();
        $("status").textContent = "FAMILY PROFILE UPDATED / " + id.toUpperCase();
      } catch (error) {
        $("status").textContent = "PROFILE NOT APPLIED / " + error.message;
      }
    });

    $("variationStrength").addEventListener("input", (event) => {
      $("variationStrengthValue").textContent = Number(event.target.value).toFixed(2);
    });
    $("applyLayout").addEventListener("click", () => {
      pushHistory();
      buildNewLayout();
    });
    $("imageInput").addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file || !file.type.startsWith("image/")) return;
      pushHistory();
      const reader = new FileReader();
      reader.onload = () =>
        applyImage(reader.result, file).catch(() => {
          $("status").textContent = "IMAGE COULD NOT BE LOADED";
        });
      reader.readAsDataURL(file);
      event.target.value = "";
    });
    $("removeImage").addEventListener("click", removeImage);
    $("fitImage").addEventListener("click", () => {
      const imageLayer =
        getLayer("image-source") || getLayer("image-placeholder");
      if (!imageLayer) return;
      pushHistory();
      state.imageScale = 1;
      state.imageX = 50;
      state.imageY = 50;
      imageLayer.imageScale = 1;
      imageLayer.imageX = 50;
      imageLayer.imageY = 50;
      setControlValue("imageScale", 1);
      setControlValue("imageX", 50);
      setControlValue("imageY", 50);
      render();
    });

    $("randomise").addEventListener("click", generateVariationSet);

    $("reset").addEventListener("click", () => {
      pushHistory();
      $("variationGallery").hidden = true;
      $("variationResults").replaceChildren();
      variationCandidates = [];
      state = {
        ...DEFAULTS,
        familyProfile: CoverFamilies.createProjectModel("archive-plate"),
        familyMaterialOverride: false,
        familyMaterialOverrideReason: "",
        metadata: { ...DEFAULT_METADATA },
        image: null,
        layers: [],
        selectedLayerId: "title",
      };
      state.colors = currentPalette();
      state.layers = CoverRenderer.createDefaultLayers(state);
      Object.entries(bindings).forEach(([id, key]) =>
        setControlValue(id, state[key]),
      );
      renderMetadata();
      render();
    });

    $("undo").addEventListener("click", async () => {
      if (!history.length) return;
      future.push(snapshot());
      await loadState(history.pop());
    });
    $("redo").addEventListener("click", async () => {
      if (!future.length) return;
      history.push(snapshot());
      await loadState(future.pop());
    });

    $("toggleGuides").addEventListener("click", () => {
      showGuides = !showGuides;
      $("guides").hidden = !showGuides;
      $("toggleGuides").textContent = "Guides: " + (showGuides ? "on" : "off");
    });
    $("snapToggle").addEventListener("change", (event) => {
      snapEnabled = event.target.checked;
    });
    $("gridToggle").addEventListener("change", (event) => {
      gridEnabled = event.target.checked;
      render();
    });

    $("layerUp").addEventListener("click", () => reorderSelected(1));
    $("layerDown").addEventListener("click", () => reorderSelected(-1));
    $("toggleLayerVisibility").addEventListener("click", () => {
      const layer = getSelectedLayer();
      if (!layer) return;
      pushHistory();
      layer.visible = !layer.visible;
      render();
    });
    $("toggleLayerLock").addEventListener("click", () => {
      const layer = getSelectedLayer();
      if (!layer || layer.id === "background") return;
      pushHistory();
      layer.locked = !layer.locked;
      render();
    });

    ["layerX", "layerY", "layerW", "layerH"].forEach((id, index) => {
      const field = ["x", "y", "width", "height"][index];
      $(id).addEventListener("change", (event) => {
        const layer = getSelectedLayer();
        if (!layer || layer.locked) return;
        setGeometry(layer, field, event.target.value);
      });
    });
    document
      .querySelectorAll("[data-align]")
      .forEach((button) =>
        button.addEventListener("click", () =>
          alignSelected(button.dataset.align),
        ),
      );

    preview.addEventListener("pointerdown", onPointerDown);
    preview.addEventListener("pointermove", onPointerMove);
    preview.addEventListener("pointerup", onPointerUp);
    preview.addEventListener("pointercancel", onPointerUp);
    preview.addEventListener("keydown", (event) => {
      if (
        !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Delete"].includes(
          event.key,
        )
      )
        return;
      if (event.key === "Delete") return;
      event.preventDefault();
      const amount = event.shiftKey ? 10 : 1;
      if (event.key === "ArrowLeft") nudgeSelected(-amount, 0);
      if (event.key === "ArrowRight") nudgeSelected(amount, 0);
      if (event.key === "ArrowUp") nudgeSelected(0, -amount);
      if (event.key === "ArrowDown") nudgeSelected(0, amount);
    });

    $("saveProject").addEventListener("click", () =>
      download(
        new Blob([JSON.stringify(snapshot(), null, 2)], {
          type: "application/json",
        }),
        "eli-lab-cover-project.json",
      ),
    );
    $("loadProject").addEventListener("click", () => $("projectInput").click());
    $("projectInput").addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(reader.result);
          pushHistory();
          await loadState(parsed);
        } catch {
          $("status").textContent = "INVALID PROJECT JSON";
        }
      };
      reader.readAsText(file);
      event.target.value = "";
    });
    $("export").addEventListener("click", async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const output = document.createElement("canvas");
      output.width = CoverRenderer.WIDTH * 3;
      output.height = CoverRenderer.HEIGHT * 3;
      state.colors = currentPalette();
      CoverRenderer.render(output, state);
      output.toBlob((blob) => {
        if (!blob) {
          $("status").textContent = "EXPORT FAILED — TRY AGAIN";
          return;
        }
        download(blob, "eli-lab-cover-3840x2160.png");
        const sizeMb = blob.size / (1024 * 1024);
        $("status").textContent =
          sizeMb > 50
            ? `EXPORTED / ${sizeMb.toFixed(1)} MB — OVER YOUTUBE'S 50 MB LIMIT`
            : `EXPORTED / 3840 × 2160 / ${sizeMb.toFixed(1)} MB`;
      }, "image/png");
    });

    window.addEventListener("keydown", (event) => {
      const target = event.target;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
        return;
      const modifier = /Mac|iPhone|iPad/.test(navigator.platform)
        ? event.metaKey
        : event.ctrlKey;
      if (modifier && event.key.toLowerCase() === "z") {
        event.preventDefault();
        (event.shiftKey ? $("redo") : $("undo")).click();
      }
    });
  }

  function applyImageLayerWithoutReadingFile() {
    const imageLayer = getLayer("image-source");
    const placeholder = getLayer("image-placeholder");
    if (placeholder) {
      placeholder.id = "image-source";
      placeholder.name = "Artwork";
      placeholder.type = "image";
    } else if (!imageLayer && state.imageData) {
      state.layers.push(
        CoverRenderer.makeLayer("image-source", "Artwork", "image", {
          x: 748,
          y: 150,
          width: 430,
          height: 430,
        }),
      );
    }
  }

  async function init() {
    state.layers = CoverRenderer.createDefaultLayers(state);
    renderMetadata();
    bindControls();
    render();
    updateHistoryButtons();
  }

  init();
})();
