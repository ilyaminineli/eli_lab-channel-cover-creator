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
    safeAreaInsetPercent: null,
    seed: 4172,
    imageData: null,
    imageSources: {},
    loadedImages: {},
    primarySourceId: null,
    nextAssetNumber: 1,
    nextFragmentNumber: 1,
    metadata: DEFAULT_METADATA,
  };

  let state = {
    ...DEFAULTS,
    familyProfile: CoverFamilies.createProjectModel("archive-plate"),
    metadata: { ...DEFAULT_METADATA },
    image: null,
    imageSources: {},
    loadedImages: {},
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
  const scalePreview320 = $("scalePreview320");
  const scalePreview160 = $("scalePreview160");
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
    const { image, loadedImages, colors, materialPolicy, ...serializable } = state;
    if (serializable.imageSources && Object.keys(serializable.imageSources).length) delete serializable.imageData;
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

  function getSelectedImageLayer() {
    return getImageLayers().find((layer) => layer.id === state.selectedLayerId) || null;
  }

  function getImageLayers() {
    return CoverFragments.getImageLayers(state.layers);
  }

  function getSourceAsset(layer) {
    return layer && layer.sourceId && state.imageSources
      ? state.imageSources[layer.sourceId] || null
      : null;
  }

  function refreshPrimaryImageAlias() {
    const first = getImageLayers()[0] || null;
    state.primarySourceId = first ? first.sourceId || null : null;
    const asset = first ? getSourceAsset(first) : null;
    state.imageData = asset ? asset.dataUrl : null;
    state.image = first && state.loadedImages ? state.loadedImages[first.sourceId] || null : null;
  }

  function applyImageProperty(key, value) {
    const active = getSelectedImageLayer();
    if (!active) return;
    const policy = CoverFamilies.getEffectiveMaterialPolicy(
      state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
    );
    const materialKeys = ["imageTreatment", "contrast", "fragmentMaterial", "fragmentMaterialStrength"];
    const sharedMaterial = materialKeys.includes(key) && policy.perFragmentTreatment !== true;
    const targets = sharedMaterial ? getImageLayers() : [active];
    targets.forEach((layer) => {
      if (key === "contrast") layer.imageContrast = Number(value);
      else layer[key] = value;
    });
  }

  function setFragmentDefaults(layer, image) {
    const policy = CoverFamilies.getEffectiveMaterialPolicy(
      state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
    );
    layer.imageScale = 1;
    layer.imageX = 50;
    layer.imageY = 50;
    layer.imageFit = policy.recommendedImageFit || "cover";
    layer.imageTreatment = policy.allowedImageTreatments.includes("photo")
      ? "photo" : policy.allowedImageTreatments[0] || "photo";
    layer.imageContrast = 1;
    layer.fragmentMaterial = "source";
    layer.fragmentMaterialStrength = 0.28;
    layer.fragmentRole = layer.id === "image-source" ? "primary" : "supporting";
    layer.fragmentNote = "";
    if (image) {
      layer.sourceWidth = image.width;
      layer.sourceHeight = image.height;
    }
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
      state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
    );
    state.materialPolicy = policy;
    const imageLayer = getSelectedImageLayer();
    const sourceAsset = getSourceAsset(imageLayer);
    const sourceRecord = sourceAsset && sourceAsset.sourceRecord;
    const materialLayer = policy.perFragmentTreatment
      ? imageLayer
      : (getImageLayers()[0] || imageLayer);
    const hasImage = Boolean(imageLayer && sourceAsset && state.loadedImages && state.loadedImages[imageLayer.sourceId]);

    if (imageLayer) {
      state.imageScale = Number(imageLayer.imageScale ?? 1);
      state.imageFit = imageLayer.imageFit || "cover";
      state.imageX = Number(imageLayer.imageX ?? 50);
      state.imageY = Number(imageLayer.imageY ?? 50);
      state.imageTreatment = materialLayer.imageTreatment || "photo";
      state.contrast = Number(materialLayer.imageContrast ?? 1);
      state.fragmentMaterial = materialLayer.fragmentMaterial || "source";
      state.fragmentMaterialStrength = Number(materialLayer.fragmentMaterialStrength ?? 0.28);
      $("fragmentNote").value = imageLayer.fragmentNote || "";
      $("fragmentRelationshipNote").value = imageLayer.relationshipNote || "";
    }

    const compositionPolicy = CoverFragments.getCompositionPolicy(state.familyProfile);
    const roleSelect = $("fragmentRole");
    const currentRole = imageLayer && imageLayer.fragmentRole || "supporting";
    const roleChoices = compositionPolicy.allowedRoles || ["primary", "supporting", "detail"];
    const visibleRoles = roleChoices.slice();
    if (currentRole && !visibleRoles.includes(currentRole)) visibleRoles.push(currentRole);
    roleSelect.replaceChildren();
    visibleRoles.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = compositionPolicy.roleLabels[value] || value;
      option.disabled = !roleChoices.includes(value);
      roleSelect.append(option);
    });
    roleSelect.value = visibleRoles.includes(currentRole) ? currentRole : "supporting";
    const relationSelect = $("fragmentRelationship");
    const existingRelation = imageLayer && imageLayer.compositionRelation || "independent";
    const relationChoices = compositionPolicy.allowed.slice();
    if (existingRelation !== "independent" && !relationChoices.includes(existingRelation)) relationChoices.push(existingRelation);
    relationSelect.replaceChildren();
    relationChoices.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = compositionPolicy.labels[value] || value;
      option.disabled = !compositionPolicy.allowed.includes(value);
      relationSelect.append(option);
    });
    relationSelect.value = relationChoices.includes(existingRelation) ? existingRelation : "independent";
    const targetSelect = $("fragmentRelationshipTarget");
    const previousTarget = imageLayer && imageLayer.relationTargetId || "";
    targetSelect.replaceChildren();
    const emptyTarget = document.createElement("option");
    emptyTarget.value = "";
    emptyTarget.textContent = "Choose target fragment";
    targetSelect.append(emptyTarget);
    getImageLayers().filter((layer) => layer.id !== (imageLayer && imageLayer.id)).forEach((layer) => {
      const option = document.createElement("option");
      option.value = layer.id;
      option.textContent = layer.name;
      targetSelect.append(option);
    });
    targetSelect.value = previousTarget && getImageLayers().some((layer) => layer.id === previousTarget)
      ? previousTarget : "";
    const relationshipWarnings = CoverFragments.analyzeRelationships(state.layers, state.familyProfile);
    $("relationshipDiagnostics").textContent = relationshipWarnings.length
      ? relationshipWarnings.map((item) => item.severity.toUpperCase() + " / " + item.message).join(" · ")
      : getImageLayers().length > 1
        ? "RELATIONSHIPS CONSISTENT WITH CURRENT FAMILY RULES / artistic judgement remains yours."
        : "ADD A SECOND FRAGMENT TO ESTABLISH A COMPOSITION RELATIONSHIP.";
    relationSelect.disabled = !hasImage || compositionPolicy.allowed.length <= 1;
    targetSelect.disabled = !hasImage || getImageLayers().length < 2;
    $("fragmentRelationshipNote").disabled = !hasImage;
    $("applyFragmentRelationship").disabled = !hasImage || getImageLayers().length < 2;
    $("fragmentRole").disabled = !hasImage;
    $("fragmentNote").disabled = !hasImage;

    const setAllowedOptions = (id, allowed) => {
      const select = $(id);
      Array.from(select.options).forEach((option) => {
        option.disabled = option.value !== "none" && !allowed.includes(option.value);
      });
    };
    setAllowedOptions("imageTreatment", policy.allowedImageTreatments);
    setAllowedOptions("texture", policy.allowedOverlayTextures);
    setAllowedOptions("imageFit", policy.allowedImageFits);
    setAllowedOptions("fragmentMaterial", policy.allowedFragmentMaterials);

    ["imageScale","imageFit","imageX","imageY","imageTreatment","contrast","fragmentMaterial","fragmentMaterialStrength"].forEach((id) => {
      if (hasImage) setControlValue(id, state[id]);
    });
    $("imageTreatment").disabled = !hasImage;
    $("imageFit").disabled = !hasImage || policy.allowedImageFits.length < 2;
    $("imageScale").disabled = !hasImage || (policy.cropMustBeExplicit && state.imageFit === "contain");
    $("imageX").disabled = !hasImage;
    $("imageY").disabled = !hasImage;
    $("contrast").disabled = !hasImage || !policy.allowSourceContrast;
    $("fragmentMaterial").disabled = !hasImage || policy.allowedFragmentMaterials.length < 2;
    $("fragmentMaterialStrength").disabled = !hasImage || !policy.perFragmentTreatment || state.fragmentMaterial === "source";
    $("fragmentRole").disabled = !hasImage;
    $("fragmentNote").disabled = !hasImage;
    $("duplicateFragment").disabled = !hasImage;
    $("removeImage").disabled = !hasImage;

    const requestedTreatment = state.imageTreatment || "photo";
    const treatmentBlocked = hasImage && !policy.allowedImageTreatments.includes(requestedTreatment);
    $("imageTreatmentHint").textContent = treatmentBlocked
      ? requestedTreatment.toUpperCase() + " is suspended by the active family rule. The saved selection is retained; the original source is rendered unchanged."
      : "Filter applies at render time. " + (policy.perFragmentTreatment ? "Each collage fragment can carry its own treatment." : "This family shares one source treatment across its image fragments.");
    $("contrastHint").textContent = policy.allowSourceContrast
      ? (policy.perFragmentTreatment ? "Contrast is independent per fragment." : "Contrast is shared across source fragments.") + " It is never baked into the uploaded source."
      : "Contrast is locked by the active family policy. Original source contrast is preserved.";
    $("fragmentMaterialHint").textContent = policy.perFragmentTreatment
      ? "Photocopy and grain are non-destructive simulations clipped to this fragment's image area."
      : "This family keeps source materials consistent across fragments; per-fragment material departures are unavailable.";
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
    $("fragmentSelectionSummary").textContent = hasImage
      ? (getImageLayers().length + " FRAGMENTS / SELECTED " + imageLayer.name + " / " + (sourceRecord && sourceRecord.fileName || "source filename not recorded"))
      : "NO FRAGMENTS / import one or more source images to begin.";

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
        ". " + getImageLayers().filter((layer) => layer.sourceId === imageLayer.sourceId).length +
        " fragment instance(s) reference this source.";
      $("sourceNote").value = sourceRecord.sourceNote || "";
      const kindBlocked = sourceRecord.kind !== "unclassified" &&
        !policy.allowedSourceKinds.includes(sourceRecord.kind);
      $("sourceKindHint").textContent = kindBlocked
        ? "Declared source kind is outside the active family combination. The record is retained; classify it differently only when accurate, or document a material override."
        : sourceRecord.kind === "unclassified"
          ? "Source kind is not inferred. Select the accurate category and add provenance/context below."
          : "Source kind is creator-declared metadata shared by every duplicate of this source.";
    } else {
      $("sourceIntegrity").textContent = "NO SOURCE IMAGE / import artwork to create a retained source record.";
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
    // Reduced proofs render the artwork only: editor overlays stay in the interactive canvas.
    CoverRenderer.render(scalePreview320, state);
    CoverRenderer.render(scalePreview160, state);
    updateLayerList();
    updateInspector();
    updateFitWarnings();
    updateSafeAreaDiagnostics();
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
      select.textContent = layer.type === "image"
        ? layer.name + " / " + (layer.fragmentRole || "fragment")
        : layer.name;
      select.disabled = layer.id === "background";
      select.addEventListener("click", () => selectLayer(layer.id));
      const flags = document.createElement("span");
      flags.className = "layer-flags";
      const stateFlags = `${layer.visible ? "" : "H"}${layer.locked ? "L" : ""}`;
      const roleFlag = layer.type === "image" ? String(layer.fragmentRole || "fragment").slice(0, 1).toUpperCase() : "";
      const relationFlag = layer.type === "image" && layer.compositionRelation && layer.compositionRelation !== "independent"
        ? "R" : "";
      flags.textContent = [stateFlags, roleFlag, relationFlag].filter(Boolean).join(" ") || "·";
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

  function updateSafeAreaDiagnostics() {
    const policy = CoverFamilies.getSafeAreaPolicy(
      state.familyProfile,
      state.safeAreaInsetPercent,
    );
    const insetPercent = policy.insetPercent;
    const marginX = CoverRenderer.WIDTH * insetPercent / 100;
    const marginY = CoverRenderer.HEIGHT * insetPercent / 100;
    const visibleText = (state.layers || []).filter((layer) =>
      layer.type === "text" && layer.visible !== false
    );
    const contacts = visibleText.filter((layer) =>
      layer.x < marginX || layer.y < marginY ||
      layer.x + layer.width > CoverRenderer.WIDTH - marginX ||
      layer.y + layer.height > CoverRenderer.HEIGHT - marginY
    );
    $("safeAreaGuide").style.inset = insetPercent + "%";
    $("safeAreaGuideLabel").textContent =
      "SAFE AREA / " + (100 - insetPercent * 2).toFixed(1).replace(/\.0$/, "") + "%";
    const insetInput = $("safeAreaInset");
    if (document.activeElement !== insetInput) insetInput.value = insetPercent;
    $("resetSafeAreaInset").disabled = !policy.isOverride;
    const familyLabel = policy.recommendations.map((item) =>
      item.name + " " + item.insetPercent + "%"
    ).join(" + ");
    $("safeAreaPolicySummary").textContent = policy.isOverride
      ? "PROJECT OVERRIDE / " + insetPercent + "% inset (family guidance: " + familyLabel + ")."
      : (policy.isHybrid ? "HYBRID GUIDANCE / " : "FAMILY GUIDANCE / ") +
        familyLabel + " → " + insetPercent + "% inset.";
    const warning = $("safeAreaWarning");
    if (contacts.length) {
      warning.classList.add("has-warning");
      warning.textContent = "TEXT SAFE-AREA CONTACT / " +
        contacts.map((layer) => layer.name || layer.id).join(", ");
    } else {
      warning.classList.remove("has-warning");
      warning.textContent = visibleText.length
        ? "TEXT SAFE AREA: CLEAR"
        : "NO VISIBLE TEXT LAYERS TO CHECK";
    }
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
    const savedSafeAreaInset = project.safeAreaInsetPercent;
    migrated.safeAreaInsetPercent = savedSafeAreaInset === null || savedSafeAreaInset === undefined || savedSafeAreaInset === ""
      ? null
      : Number.isFinite(Number(savedSafeAreaInset)) && Number(savedSafeAreaInset) >= 0 && Number(savedSafeAreaInset) <= 20
        ? Math.round(Number(savedSafeAreaInset) * 2) / 2
        : null;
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
    Object.assign(migrated, CoverFragments.normalizeProjectSources(migrated));
    if (!migrated.imageData && migrated.primarySourceId && migrated.imageSources[migrated.primarySourceId]) {
      migrated.imageData = migrated.imageSources[migrated.primarySourceId].dataUrl;
    }
    return migrated;
  }

  async function loadState(project) {
    const migrated = migrateProject(project);
    state = { ...migrated, image: null, loadedImages: {} };
    const entries = Object.entries(state.imageSources || {});
    const failures = [];
    await Promise.all(entries.map(async ([sourceId, asset]) => {
      try {
        const image = await hydrateImage(asset && asset.dataUrl);
        if (image) {
          state.loadedImages[sourceId] = image;
          const previous = asset.sourceRecord || {};
          asset.sourceRecord = CoverFamilies.createSourceRecord({
            ...previous,
            id: sourceId,
            width: image.width,
            height: image.height,
            provenanceStatus: previous.provenanceStatus || "unrecorded-legacy",
          });
        }
      } catch {
        failures.push(sourceId);
      }
    }));
    const images = getImageLayers();
    images.forEach((layer) => {
      if (state.loadedImages[layer.sourceId]) layer.type = "image";
    });
    refreshPrimaryImageAlias();
    if (!images.length && state.imageData) {
      $("status").textContent = "SOURCE DATA FOUND WITHOUT A FRAGMENT LAYER";
    } else if (failures.length) {
      $("status").textContent = "SOME SOURCE IMAGES COULD NOT BE LOADED / " + failures.join(", ");
    }
    Object.entries(bindings).forEach(([id, key]) => setControlValue(id, state[key]));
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
    return hydrateImage(dataUrl).then((image) => {
      if (!state.imageSources) state.imageSources = {};
      if (!state.loadedImages) state.loadedImages = {};
      const sourceId = CoverFragments.nextSourceId(state.imageSources, state.nextAssetNumber);
      const sourceRecord = CoverFamilies.createSourceRecord({
        id: sourceId,
        kind: "unclassified",
        fileName: file && file.name,
        mimeType: file && file.type,
        byteSize: file && file.size,
        lastModified: file && file.lastModified,
        width: image.width,
        height: image.height,
        provenanceStatus: file ? "file-metadata-recorded" : "provenance-unrecorded",
      });
      state.imageSources[sourceId] = { dataUrl, sourceRecord };
      state.loadedImages[sourceId] = image;

      const existing = getImageLayers();
      const placeholder = !existing.length && getLayer("image-placeholder");
      let layer;
      if (placeholder) {
        placeholder.id = Number(state.nextFragmentNumber) <= 1 ? "image-source" : "fragment-" + state.nextFragmentNumber;
        placeholder.name = "Fragment 1";
        placeholder.type = "image";
        layer = placeholder;
        layer.sourceId = sourceId;
      } else {
        const number = CoverFragments.nextFragmentNumber(state.layers, state.nextFragmentNumber);
        const width = 460;
        const ratio = image.width / Math.max(1, image.height);
        const height = Math.max(220, Math.min(500, width / Math.max(0.4, Math.min(2.4, ratio))));
        const offset = Math.max(0, existing.length - 1);
        layer = CoverFragments.createFragmentLayer(
          state.layers,
          sourceId,
          {
            x: 240 + (offset % 4) * 48,
            y: 118 + (offset % 3) * 36,
            width,
            height,
          },
          CoverRenderer.makeLayer,
          state.nextFragmentNumber,
        );
        layer.name = "Fragment " + number;
        const lastImageIndex = state.layers.reduce(
          (last, item, index) => item.type === "image" ? index : last,
          -1,
        );
        state.layers.splice(lastImageIndex >= 0 ? lastImageIndex + 1 : state.layers.length, 0, layer);
      }
      setFragmentDefaults(layer, image);
      if (!existing.length) layer.fragmentRole = "primary";
      layer.sourceId = sourceId;
      state.nextAssetNumber = Math.max(Number(state.nextAssetNumber) || 1, Number(sourceId.split("-").pop()) + 1);
      state.nextFragmentNumber = Math.max(Number(state.nextFragmentNumber) || 1, CoverFragments.nextFragmentNumber(state.layers));
      state.selectedLayerId = layer.id;
      refreshPrimaryImageAlias();
      render();
      return layer;
    });
  }

  function readImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read " + file.name));
      reader.readAsDataURL(file);
    });
  }

  async function importImageFiles(files) {
    const valid = Array.from(files || []).filter((file) => file && file.type.startsWith("image/"));
    if (!valid.length) return;
    pushHistory();
    const errors = [];
    for (const file of valid) {
      try {
        const dataUrl = await readImageFile(file);
        await applyImage(dataUrl, file);
      } catch {
        errors.push(file.name);
      }
    }
    $("status").textContent = errors.length
      ? "IMPORTED WITH ERRORS / " + errors.join(", ")
      : "IMPORTED / " + valid.length + " SOURCE FILE(S) / " + getImageLayers().length + " FRAGMENTS";
  }

  function applySelectedRelationship() {
    const selected = getSelectedImageLayer();
    if (!selected) return;
    const relation = $("fragmentRelationship").value;
    const targetId = $("fragmentRelationshipTarget").value;
    if (relation !== "independent" && !targetId) {
      $("status").textContent = "CHOOSE A TARGET FRAGMENT FOR THIS RELATIONSHIP";
      return;
    }
    const policy = CoverFragments.getCompositionPolicy(state.familyProfile);
    try {
      const result = CoverFragments.applyRelationship(state.layers, {
        selectedId: selected.id,
        targetId,
        relation,
        note: $("fragmentRelationshipNote").value,
        policy,
        canvasWidth: CoverRenderer.WIDTH,
        canvasHeight: CoverRenderer.HEIGHT,
        gap: 28,
      });
      pushHistory();
      state.layers = result.layers;
      state.selectedLayerId = result.selectedId;
      render();
      $("status").textContent = "RELATIONSHIP APPLIED / " + relation.toUpperCase().replace(/-/g, " ");
    } catch (error) {
      $("status").textContent = "RELATIONSHIP NOT APPLIED / " + error.message;
    }
  }

  function duplicateSelectedFragment() {
    const selected = getSelectedImageLayer();
    if (!selected) return;
    pushHistory();
    try {
      const beforeIds = new Set(state.layers.map((layer) => layer.id));
      state.layers = CoverFragments.duplicateFragment(state.layers, selected.id, state.nextFragmentNumber);
      const copy = state.layers.find((layer) => !beforeIds.has(layer.id));
      if (!copy) throw new Error("Duplicated fragment was not created.");
      state.selectedLayerId = copy.id;
      state.nextFragmentNumber = CoverFragments.nextFragmentNumber(state.layers, state.nextFragmentNumber);
      render();
      $("status").textContent = "FRAGMENT DUPLICATED / SAME SOURCE / NEW INSTANCE";
    } catch (error) {
      $("status").textContent = error.message;
    }
  }

  function removeImage() {
    const selected = getSelectedImageLayer();
    if (!selected) return;
    pushHistory();
    const index = state.layers.findIndex((layer) => layer.id === selected.id);
    const imageIndex = getImageLayers().findIndex((layer) => layer.id === selected.id);
    const placeholder = {
      x: selected.x, y: selected.y, width: selected.width, height: selected.height,
      imageScale: 1, imageX: 50, imageY: 50,
    };
    state.layers = CoverFragments.removeFragment(state.layers, selected.id);
    state.imageSources = CoverFragments.pruneImageSources(state.imageSources, state.layers);
    const referenced = new Set(Object.keys(state.imageSources));
    Object.keys(state.loadedImages || {}).forEach((id) => {
      if (!referenced.has(id)) delete state.loadedImages[id];
    });
    if (!getImageLayers().length) {
      const layer = CoverRenderer.makeLayer("image-placeholder", "Image placeholder", "placeholder", {
        ...placeholder,
        style: { strokeToken: "accent", strokeWidth: 2, dash: [10, 12] },
      });
      state.layers.splice(Math.max(0, index), 0, layer);
      state.selectedLayerId = "image-placeholder";
    } else {
      const next = getImageLayers()[Math.min(imageIndex, getImageLayers().length - 1)] || getImageLayers()[0];
      state.selectedLayerId = next.id;
    }
    refreshPrimaryImageAlias();
    render();
    $("status").textContent = "FRAGMENT REMOVED / SOURCE RETAINED WHILE REFERENCED";
  }


  let variationCandidates = [];
  let variationStudy = null;
  let studyShowExcluded = false;
  function studyPreviewDimensions() {
    const width=Number($("studyPreviewScale").value||320);
    return {width,height:Math.round(width*9/16)};
  }
  function renderStudyPreview(canvas,candidate) {
    const size=studyPreviewDimensions(); canvas.width=size.width; canvas.height=size.height;
    const runtime=variationStudy&&variationStudy.runtime?variationStudy.runtime:
      {image:state.image,loadedImages:state.loadedImages,materialPolicy:state.materialPolicy};
    CoverRenderer.render(canvas,{...candidate.state,image:runtime.image,loadedImages:runtime.loadedImages,
      materialPolicy:runtime.materialPolicy,
      colors:{...(CoverRenderer.PALETTES[candidate.state.palette]||CoverRenderer.PALETTES.unfixedNight)}});
  }
  function studyButton(label,onClick) {
    const button=document.createElement("button"); button.type="button";
    button.className="button secondary small"; button.textContent=label; button.addEventListener("click",onClick);
    return button;
  }
  function formatStudyValue(value) {
    if(value===null||value===undefined)return "∅";
    return typeof value==="object"?JSON.stringify(value):String(value);
  }
  function renderVariationStudy() {
    if(!variationStudy)return;
    const root=$("variationResults"); root.replaceChildren();
    const pinned=variationStudy.pinnedIds,excluded=variationStudy.excludedIds;
    let visible=0;
    variationStudy.candidates.forEach((candidate)=>{
      const isExcluded=excluded.has(candidate.id); if(isExcluded&&!studyShowExcluded)return; visible++;
      const card=document.createElement("article");
      card.className="variation-card"+(pinned.has(candidate.id)?" is-pinned":"")+(isExcluded?" is-excluded":"");
      const canvas=document.createElement("canvas"); canvas.className="study-preview";
      canvas.setAttribute("aria-label","Candidate "+candidate.studyIndex+" at "+$("studyPreviewScale").value+" px");
      renderStudyPreview(canvas,candidate);
      const heading=document.createElement("h3");
      heading.textContent="CANDIDATE "+String(candidate.studyIndex).padStart(2,"0")+
        (pinned.has(candidate.id)?" / PINNED":"")+(isExcluded?" / EXCLUDED":"");
      const family=document.createElement("p"); family.className="study-card-family";
      family.textContent="FAMILY / "+((candidate.family&&candidate.family.label)||"Active family")+
        (candidate.family&&candidate.family.secondary?" + "+candidate.family.secondary:"");
      const changes=document.createElement("p"); changes.className="study-card-mutations";
      changes.textContent="MUTATIONS / "+(candidate.mutations||[]).map((mutation)=>{
        if(mutation.kind==="relationship")return "RELATION / "+(mutation.from&&mutation.from.relation)+" → "+
          (mutation.to&&mutation.to.relation)+" / "+mutation.selectedId+
          (mutation.targetId?" ↔ "+mutation.targetId:"")+" / "+mutation.reason;
        return mutation.label+" / "+mutation.path+" / "+formatStudyValue(mutation.from)+" → "+formatStudyValue(mutation.to);
      }).join(" · ");
      if(!candidate.mutations||!candidate.mutations.length)changes.textContent="MUTATIONS / "+(candidate.changes||[]).join(", ");
      const report=document.createElement("p"); report.className="study-card-diagnostics";
      const notes=candidate.evaluation&&candidate.evaluation.notes||[];
      const relationNotes=(candidate.changes||[]).includes("relationships")
        ?CoverFragments.analyzeRelationships(candidate.state.layers,candidate.state.familyProfile)
          .map((warning)=>warning.severity.toUpperCase()+" / "+warning.message):[];
      report.textContent="TECHNICAL / "+(notes.length?notes.join(" · "):"No text overflow or safe-margin contact detected")+
        (relationNotes.length?" / RELATIONSHIP STRUCTURE / "+relationNotes.join(" · "):"");
      const review=document.createElement("p"); review.className="study-card-review";
      review.textContent="PERCEPTUAL REVIEW / small-scale survival · figure/ground · grouping · hierarchy · balance/tension · material reading · promise/context";
      const note=document.createElement("textarea"); note.className="study-note"; note.rows=2;
      note.placeholder="Creator observation: what changes in the reading?";
      note.setAttribute("aria-label","Perceptual notes for candidate "+candidate.studyIndex);
      note.value=candidate.studyNote||""; note.addEventListener("input",()=>{candidate.studyNote=note.value;});
      const actions=document.createElement("div"); actions.className="study-card-actions";
      actions.append(
        studyButton(pinned.has(candidate.id)?"Unpin":"Pin",()=>{if(pinned.has(candidate.id))pinned.delete(candidate.id);else pinned.add(candidate.id);renderVariationStudy();}),
        studyButton(isExcluded?"Reinstate":"Exclude",()=>{if(isExcluded)excluded.delete(candidate.id);else excluded.add(candidate.id);renderVariationStudy();}),
        studyButton("Remix",()=>remixStudyCandidate(candidate)),
        studyButton("Apply to cover",()=>applyVariation(candidate))
      );
      card.append(canvas,heading,family,changes,report,review,note,actions); root.append(card);
    });
    const total=variationStudy.candidates.length;
    $("studySummary").textContent="PARENT / SEED "+variationStudy.parentSeed+" · CANDIDATES "+total+
      " · INCLUDED "+(total-excluded.size)+" · PINNED "+pinned.size+" · EXCLUDED "+excluded.size+
      " · VISIBLE "+visible+" · FAMILY ACTIONS USE THE PRIMARY/SECONDARY INTERSECTION";
    $("toggleStudyExcluded").disabled=excluded.size===0;
    $("toggleStudyExcluded").textContent=studyShowExcluded?"Hide excluded":"Show excluded ("+excluded.size+")";
    $("restoreStudyParent").disabled=!variationStudy.parentState;
  }
  async function generateVariationSet() {
    const scope=$("variationScope").value;
    if(scope==="image"&&!state.imageData&&!Object.keys(state.imageSources||{}).length) {
      $("variationGallery").hidden=true; $("variationResults").replaceChildren();
      $("status").textContent="ADD AN IMAGE TO VARY IMAGE TREATMENT"; return;
    }
    if(document.fonts&&document.fonts.ready)await document.fonts.ready;
    const metricsCanvas = document.createElement("canvas");
    const metricsContext = metricsCanvas.getContext("2d");
    const parentState=snapshot(),selected=getSelectedImageLayer();
    try {
      variationCandidates=CoverVariation.generateCandidates(state,{
        count:Number($("variationCount").value||6),mode:$("variationMode").value,scope,
        strength:Number($("variationStrength").value||.45),context: metricsContext,
        selectedId:selected?selected.id:undefined,targetId:selected?(selected.relationTargetId||undefined):undefined,
      });
    } catch(error) {
      $("status").textContent="STUDY NOT GENERATED / "+(error&&error.message?error.message:"CHECK FAMILY AND FRAGMENT POLICY"); return;
    }
    if(!variationCandidates.length){$("status").textContent="NO COMPATIBLE CANDIDATES";return;}
    variationStudy={parentState,parentSeed:state.seed,candidates:variationCandidates,
      pinnedIds:new Set(),excludedIds:new Set(),nextIndex:variationCandidates.length+1,
      runtime:{image:state.image,loadedImages:state.loadedImages,materialPolicy:state.materialPolicy}};
    studyShowExcluded = false;
    $("variationGallery").hidden = false;
    renderVariationStudy();
    $("status").textContent="STUDY CREATED / "+variationCandidates.length+" CANDIDATES / PARENT SEED "+state.seed;
  }
  function remixStudyCandidate(candidate) {
    if(!variationStudy||!candidate)return;
    const seed=(Math.abs(Math.trunc(Number(candidate.state.seed)||variationStudy.parentSeed||1))+
      variationStudy.nextIndex*2654435761)>>>0;
    try {
      const remixes=CoverVariation.remixCandidate(candidate,{count:4,mode:"remix",strength:.65,seed:seed||1});
      if(!remixes.length){$("status").textContent="REMIX NOT CREATED / NO ALTERNATE RELATION";return;}
      const remix=remixes[0]; remix.id="candidate-"+variationStudy.nextIndex;
      remix.studyIndex=variationStudy.nextIndex; remix.parentCandidateId=candidate.id; variationStudy.nextIndex++;
      variationStudy.candidates.push(remix); variationCandidates=variationStudy.candidates;
      renderVariationStudy(); $("status").textContent="REMIX ADDED / "+remix.id.toUpperCase()+" / PARENT RETAINED";
    } catch(error) {
      $("status").textContent="REMIX NOT CREATED / "+(error&&error.message?error.message:"NO ALTERNATIVE");
    }
  }
  async function applyVariation(candidate) {
    if(!candidate||!candidate.state)return; pushHistory();
    try {
      await loadState(candidate.state);
      state.selectedLayerId=candidate.state.selectedLayerId&&state.layers.some((layer)=>layer.id===candidate.state.selectedLayerId)
        ?candidate.state.selectedLayerId:"title";
      render(); $("status").textContent="CANDIDATE APPLIED / "+candidate.id.toUpperCase()+" / STUDY PARENT RETAINED";
    } catch(error) {
      $("status").textContent="CANDIDATE LOAD FAILED / "+(error&&error.message?error.message:"SOURCE COULD NOT BE RESTORED");
    }
  }
  async function restoreStudyParent() {
    if(!variationStudy||!variationStudy.parentState)return; pushHistory();
    try {
      await loadState(variationStudy.parentState); render();
      $("status").textContent="PARENT RESTORED / SEED "+variationStudy.parentSeed+" / STUDY RETAINED";
    } catch(error) {
      $("status").textContent="PARENT RESTORE FAILED / "+(error&&error.message?error.message:"SOURCE COULD NOT BE RESTORED");
    }
  }

  function bindControls() {
    Object.entries(bindings).forEach(([id, key]) => {
      $(id).addEventListener("input", (event) => {
        pushHistory();
        const numeric =
          event.target.type === "range" || event.target.type === "number";
        state[key] = numeric ? Number(event.target.value) : event.target.value;
        if (["imageScale","imageFit","imageX","imageY","imageTreatment","contrast"].includes(key)) {
          applyImageProperty(key, state[key]);
        }
        if (key === "layout") {
          // Keep the chosen layout as an explicit action; do not silently discard edited layers.
        }
        render();
        setControlValue(id, state[key]);
      });
    });

    $("fragmentMaterial").addEventListener("change", (event) => {
      const value = event.target.value;
      const policy = CoverFamilies.getEffectiveMaterialPolicy(
        state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
      );
      if (!policy.allowedFragmentMaterials.includes(value)) {
        render();
        $("status").textContent = "FRAGMENT MATERIAL NOT ALLOWED BY ACTIVE FAMILY";
        return;
      }
      pushHistory();
      state.fragmentMaterial = value;
      applyImageProperty("fragmentMaterial", value);
      render();
    });
    $("fragmentMaterialStrength").addEventListener("input", (event) => {
      const value = Number(event.target.value);
      state.fragmentMaterialStrength = value;
      applyImageProperty("fragmentMaterialStrength", value);
      $("fragmentMaterialStrengthValue").textContent = value.toFixed(2);
      render();
    });
    $("applyFragmentRelationship").addEventListener("click", applySelectedRelationship);
    $("fragmentRole").addEventListener("change", (event) => {
      const layer = getSelectedImageLayer();
      if (!layer) return;
      pushHistory();
      layer.fragmentRole = event.target.value;
      render();
    });
    $("fragmentNote").addEventListener("change", (event) => {
      const layer = getSelectedImageLayer();
      if (!layer) return;
      pushHistory();
      layer.fragmentNote = event.target.value;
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
      const asset = getSourceAsset(getSelectedImageLayer());
      if (!asset || !asset.sourceRecord) return;
      const policy = CoverFamilies.getEffectiveMaterialPolicy(
        state.familyProfile, state.familyMaterialOverride, state.familyMaterialOverrideReason,
      );
      if (!CoverFamilies.validateSourceKind(event.target.value, policy)) {
        render();
        $("status").textContent = "SOURCE KIND NOT ACCEPTED / use a supported family category or a documented override.";
        return;
      }
      pushHistory();
      asset.sourceRecord = { ...asset.sourceRecord, kind: event.target.value };
      render();
    });
    $("sourceNote").addEventListener("change", (event) => {
      const asset = getSourceAsset(getSelectedImageLayer());
      if (!asset || !asset.sourceRecord) return;
      pushHistory();
      asset.sourceRecord = { ...asset.sourceRecord, sourceNote: event.target.value };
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
      const files = event.target.files;
      if (!files || !files.length) return;
      importImageFiles(files).catch(() => {
        $("status").textContent = "IMAGE IMPORT FAILED";
      });
      event.target.value = "";
    });
    $("duplicateFragment").addEventListener("click", duplicateSelectedFragment);
    $("removeImage").addEventListener("click", removeImage);
    $("fitImage").addEventListener("click", () => {
      const imageLayer = getSelectedImageLayer();
      if (!imageLayer) return;
      pushHistory();
      imageLayer.imageScale = 1;
      imageLayer.imageX = 50;
      imageLayer.imageY = 50;
      setControlValue("imageScale", 1);
      setControlValue("imageX", 50);
      setControlValue("imageY", 50);
      render();
    });

    $("randomise").addEventListener("click", generateVariationSet);
    $("studyPreviewScale").addEventListener("change", renderVariationStudy);
    $("toggleStudyExcluded").addEventListener("click", () => { studyShowExcluded = !studyShowExcluded; renderVariationStudy(); });
    $("restoreStudyParent").addEventListener("click", restoreStudyParent);

    $("reset").addEventListener("click", () => {
      pushHistory();
      $("variationGallery").hidden = true;
      $("variationResults").replaceChildren();
      variationCandidates = [];
      variationStudy = null;
      studyShowExcluded = false;
      state = {
        ...DEFAULTS,
        familyProfile: CoverFamilies.createProjectModel("archive-plate"),
        familyMaterialOverride: false,
        familyMaterialOverrideReason: "",
        metadata: { ...DEFAULT_METADATA },
        image: null,
        imageData: null,
        imageSources: {},
        loadedImages: {},
        primarySourceId: null,
        nextAssetNumber: 1,
        nextFragmentNumber: 1,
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
    $("safeAreaInset").addEventListener("change", (event) => {
      const value = Number(event.target.value);
      if (!event.target.value.trim() || !Number.isFinite(value) || value < 0 || value > 20) {
        updateSafeAreaDiagnostics();
        return;
      }
      pushHistory();
      state.safeAreaInsetPercent = Math.round(value * 2) / 2;
      event.target.value = state.safeAreaInsetPercent;
      render();
    });
    $("resetSafeAreaInset").addEventListener("click", () => {
      if (state.safeAreaInsetPercent === null) return;
      pushHistory();
      state.safeAreaInsetPercent = null;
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
    const getExportDimensions = () => {
      const width = Number($("exportResolution").value);
      const dimensions = {
        3840: { width: 3840, height: 2160 },
        1280: { width: 1280, height: 720 },
        320: { width: 320, height: 180 },
        160: { width: 160, height: 90 },
      };
      return dimensions[width] || dimensions[3840];
    };

    const exportStatus = (blob, format, dimensions) => {
      const sizeMb = blob.size / (1024 * 1024);
      const overLimit = sizeMb > 50;
      const formatName = format.toUpperCase();
      const sizeLabel = `${dimensions.width} × ${dimensions.height}`;
      const quality = format === "jpeg" ? ` / QUALITY ${$("jpegQuality").value}%` : "";
      $("status").textContent = overLimit
        ? `EXPORTED ${formatName} / ${sizeLabel}${quality} / ${sizeMb.toFixed(1)} MB — OVER YOUTUBE'S 50 MB LIMIT`
        : `EXPORTED ${formatName} / ${sizeLabel}${quality} / ${sizeMb.toFixed(1)} MB`;
    };

    function renderExportBlob(format, quality, dimensions) {
      return new Promise((resolve, reject) => {
        const output = document.createElement("canvas");
        output.width = dimensions.width;
        output.height = dimensions.height;
        state.colors = currentPalette();
        CoverRenderer.render(output, state);
        const mime = format === "jpeg" ? "image/jpeg" : "image/png";
        output.toBlob((blob) => {
          if (!blob) {
            reject(new Error("The browser could not encode this export."));
            return;
          }
          if (blob.type !== mime) {
            reject(new Error(`${format.toUpperCase()} export is not supported by this browser.`));
            return;
          }
          resolve(blob);
        }, mime, format === "jpeg" ? quality : undefined);
      });
    }

    async function exportCover(format) {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const quality = Math.max(0.6, Math.min(1, Number($("jpegQuality").value) / 100));
      const dimensions = getExportDimensions();
      const sizeLabel = `${dimensions.width} × ${dimensions.height}`;
      $("status").textContent = `EXPORTING ${format.toUpperCase()} / ${sizeLabel}`;
      try {
        const blob = await renderExportBlob(format, quality, dimensions);
        const extension = format === "jpeg" ? "jpg" : "png";
        download(blob, `eli-lab-cover-${dimensions.width}x${dimensions.height}.${extension}`);
        exportStatus(blob, format, dimensions);
      } catch (error) {
        $("status").textContent = "EXPORT FAILED — " + (error && error.message ? error.message : "TRY AGAIN");
      }
    }

    $("exportPng").addEventListener("click", () => exportCover("png"));
    $("exportJpeg").addEventListener("click", () => exportCover("jpeg"));
    $("jpegQuality").addEventListener("input", (event) => {
      $("jpegQualityValue").textContent = event.target.value + "%";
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
