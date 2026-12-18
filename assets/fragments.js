(() => {
  "use strict";

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
  const isImageLayer = (layer) => Boolean(layer) && (
    layer.type === "image" ||
    layer.id === "image-source" ||
    layer.id === "image-placeholder" ||
    layer.type === "placeholder" && Boolean(layer.sourceId)
  );

  function getImageLayers(layers) {
    return (Array.isArray(layers) ? layers : []).filter((layer) => layer && layer.type === "image");
  }

  function getSelectedImageLayer(layers, selectedLayerId) {
    const images = getImageLayers(layers);
    return images.find((layer) => layer.id === selectedLayerId) || images[0] || null;
  }

  function nextNumber(values, prefix) {
    const expression = new RegExp("^" + prefix + "-(\\d+)$");
    return (values || []).reduce((max, value) => {
      const match = String(value).match(expression);
      return match ? Math.max(max, Number(match[1]) + 1) : max;
    }, 1);
  }

  function nextSourceId(imageSources, nextAssetNumber) {
    return "source-" + Math.max(nextNumber(Object.keys(imageSources || {}), "source"), Number(nextAssetNumber) || 1);
  }

  function nextFragmentNumber(layers, nextFragmentNumberHint) {
    const ids = (layers || []).map((layer) => layer.id);
    const numbered = nextNumber(ids, "fragment");
    const legacyPrimary = ids.includes("image-source") ? 2 : 1;
    return Math.max(numbered, legacyPrimary, Number(nextFragmentNumberHint) || 1);
  }

  function createFragmentLayer(layers, sourceId, geometry, makeLayer, nextFragmentNumberHint) {
    if (typeof makeLayer !== "function") throw new Error("A layer factory is required.");
    if (!sourceId) throw new Error("A source asset ID is required.");
    const number = nextFragmentNumber(layers, nextFragmentNumberHint);
    const hasImages = getImageLayers(layers).length > 0;
    const id = hasImages ? "fragment-" + number : "image-source";
    const layer = makeLayer(id, "Fragment " + number, "image", geometry || {});
    layer.sourceId = sourceId;
    layer.fragmentRole = hasImages ? "supporting" : "primary";
    layer.fragmentNote = "";
    layer.fragmentMaterial = "source";
    layer.fragmentMaterialStrength = 0.28;
    layer.imageFit = layer.imageFit || "cover";
    layer.imageTreatment = layer.imageTreatment || "photo";
    layer.imageContrast = Number(layer.imageContrast ?? 1);
    return layer;
  }

  function duplicateFragment(layers, fragmentId, nextFragmentNumberHint) {
    const source = (layers || []).find((layer) => layer.id === fragmentId && layer.type === "image");
    if (!source) throw new Error("Select an image fragment before duplicating it.");
    const number = nextFragmentNumber(layers, nextFragmentNumberHint);
    const copy = clone(source);
    copy.id = "fragment-" + number;
    copy.name = "Fragment " + number;
    copy.x = Number(copy.x || 0) + 26;
    copy.y = Number(copy.y || 0) + 22;
    copy.fragmentRole = "detail";
    copy.fragmentNote = "";
    copy.visible = true;
    copy.locked = false;
    const result = (layers || []).slice();
    const sourceIndex = result.findIndex((layer) => layer.id === fragmentId);
    result.splice(sourceIndex + 1, 0, copy);
    return result;
  }

  function removeFragment(layers, fragmentId) {
    const source = (layers || []).find((layer) => layer.id === fragmentId && layer.type === "image");
    if (!source) throw new Error("Select an image fragment before removing it.");
    return (layers || []).filter((layer) => layer.id !== fragmentId);
  }

  function pruneImageSources(imageSources, layers) {
    const referenced = new Set(getImageLayers(layers).map((layer) => layer.sourceId).filter(Boolean));
    const result = {};
    Object.entries(isRecord(imageSources) ? imageSources : {}).forEach(([id, source]) => {
      if (referenced.has(id)) result[id] = clone(source);
    });
    return result;
  }

  function normalizeProjectSources(project) {
    const input = isRecord(project) ? project : {};
    const layers = clone(Array.isArray(input.layers) ? input.layers : []);
    const imageSources = isRecord(input.imageSources) ? clone(input.imageSources) : {};
    let primarySourceId = input.primarySourceId && imageSources[input.primarySourceId]
      ? input.primarySourceId
      : null;

    const legacyLayer = layers.find((layer) => layer && (
      layer.id === "image-source" || layer.id === "image-placeholder"
    ));
    if (!Object.keys(imageSources).length && input.imageData) {
      const id = "source-1";
      imageSources[id] = {
        dataUrl: input.imageData,
        sourceRecord: clone((legacyLayer && legacyLayer.sourceRecord) || {
          id: id,
          kind: "unclassified",
          retention: "embedded-original",
          provenanceStatus: "unrecorded-legacy",
          sourceNote: "",
        }),
      };
      primarySourceId = id;
    }

    const firstAssetId = primarySourceId || Object.keys(imageSources)[0] || null;
    if (input.imageData && firstAssetId && !layers.some((layer) => layer && layer.id === "image-source")) {
      const placeholder = layers.find((layer) => layer && layer.id === "image-placeholder");
      if (placeholder) {
        placeholder.id = "image-source";
        placeholder.name = "Fragment 1";
        placeholder.type = "image";
      }
    }
    let sequence = 0;
    layers.forEach((layer) => {
      if (!layer || !isImageLayer(layer)) return;
      if (!layer.sourceId && firstAssetId && layer.type === "image") layer.sourceId = firstAssetId;
      if (layer.type === "image") {
        sequence++;
        if (!layer.fragmentRole) layer.fragmentRole = sequence === 1 ? "primary" : "supporting";
        if (typeof layer.fragmentNote !== "string") layer.fragmentNote = "";
        if (!layer.fragmentMaterial) layer.fragmentMaterial = "source";
        if (!Number.isFinite(Number(layer.fragmentMaterialStrength))) layer.fragmentMaterialStrength = 0.28;
        if (!layer.imageFit) layer.imageFit = input.imageFit || "cover";
        if (!layer.imageTreatment) layer.imageTreatment = "photo";
        if (!Number.isFinite(Number(layer.imageContrast))) layer.imageContrast = Number(input.contrast ?? 1);
      }
    });

    const sourceNumber = nextNumber(Object.keys(imageSources), "source");
    const fragmentNumber = nextFragmentNumber(layers, input.nextFragmentNumber);
    return {
      imageSources,
      primarySourceId: firstAssetId,
      nextAssetNumber: Math.max(Number(input.nextAssetNumber) || 1, sourceNumber),
      nextFragmentNumber: Math.max(Number(input.nextFragmentNumber) || 1, fragmentNumber),
      layers,
    };
  }

  const API = {
    clone,
    isImageLayer,
    getImageLayers,
    getSelectedImageLayer,
    nextSourceId,
    nextFragmentNumber,
    createFragmentLayer,
    duplicateFragment,
    removeFragment,
    pruneImageSources,
    normalizeProjectSources,
  };
  globalThis.CoverFragments = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
