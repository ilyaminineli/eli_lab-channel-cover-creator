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
    return selectedLayerId
      ? images.find((layer) => layer.id === selectedLayerId) || null
      : images[0] || null;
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
    copy.compositionRelation = "independent";
    copy.relationTargetId = null;
    copy.relationshipGroupId = null;
    copy.relationshipOrder = 0;
    copy.relationshipNote = "";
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

  const RELATIONSHIP_LABELS = {
    "independent": "Independent",
    "focus-detail": "Focus / detail",
    "contextual-pair": "Contextual pair",
    "overall-detail": "Overall / detail",
    "juxtaposition": "Juxtaposition",
    "repetition": "Repetition",
    "overlap": "Overlap",
    "collision": "Collision",
    "sequence": "Sequence",
    "contact-strip": "Contact strip",
  };

  function intersection(values) {
    if (!values.length) return [];
    return values[0].filter((value) => values.every((list) => list.includes(value)));
  }

  function getCompositionPolicy(familyModel) {
    const model = isRecord(familyModel) ? familyModel : {};
    const ids = [model.primaryFamily || "archive-plate", model.secondaryFamily]
      .filter((id, index, list) => id && list.indexOf(id) === index);
    const profiles = ids.map((id) => model.profiles && model.profiles[id]).filter(Boolean);
    const allowed = profiles.length
      ? intersection(profiles.map((profile) =>
          profile.composition && Array.isArray(profile.composition.relationshipActions)
            ? profile.composition.relationshipActions
            : []
        ))
      : [];
    const allowedRoles = profiles.length
      ? intersection(profiles.map((profile) =>
          profile.composition && isRecord(profile.composition.roleLabels)
            ? Object.keys(profile.composition.roleLabels)
            : []
        ))
      : ["primary", "supporting", "detail"];
    const roleLabels = profiles.length && profiles[0].composition
      ? { ...(profiles[0].composition.roleLabels || {}) }
      : { primary: "Primary", supporting: "Supporting", detail: "Detail" };
    return {
      families: ids,
      allowed: ["independent", ...allowed],
      allowedRoles,
      roleLabels,
      labels: { ...RELATIONSHIP_LABELS },
    };
  }

  function rectangleIntersection(a, b) {
    const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
    const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
    const area = width * height;
    return {
      area,
      ratio: area / Math.max(1, Math.min(a.width * a.height, b.width * b.height)),
    };
  }

  function getRelationLayer(layers, id) {
    return (layers || []).find((layer) => layer && layer.id === id && layer.type === "image") || null;
  }

  function nextRelationshipGroup(layers, prefix) {
    const groups = getImageLayers(layers).map((layer) => layer.relationshipGroupId).filter(Boolean);
    return prefix + "-" + (groups.length + 1) + "-" + getImageLayers(layers).length;
  }

  function applyRelationship(layers, options = {}) {
    const source = Array.isArray(layers) ? layers : [];
    const selectedId = options.selectedId;
    const relation = options.relation || "independent";
    const selected = getRelationLayer(source, selectedId);
    if (!selected) throw new Error("Select an image fragment first.");
    if (relation === "independent") {
      const result = clone(source);
      const item = getRelationLayer(result, selectedId);
      item.compositionRelation = "independent";
      item.relationTargetId = null;
      item.relationshipGroupId = null;
      item.relationshipOrder = 0;
      item.relationshipNote = "";
      return { layers: result, selectedId, relation, targetId: null };
    }

    const policy = options.policy || { allowed: Object.keys(RELATIONSHIP_LABELS) };
    if (!policy.allowed.includes(relation)) {
      throw new Error("This relationship is not available under the active family combination.");
    }

    const targetId = options.targetId;
    const target = getRelationLayer(source, targetId);
    if (!target || target.id === selected.id) {
      throw new Error("Choose a different image fragment as the relationship target.");
    }
    if (selected.locked || target.locked) {
      throw new Error("Unlock both fragments before arranging their relationship.");
    }
    if (relation === "repetition" && selected.sourceId !== target.sourceId) {
      throw new Error("Repetition requires two instances of the same source asset. Duplicate the source fragment first.");
    }

    const result = clone(source);
    let item = getRelationLayer(result, selectedId);
    let reference = getRelationLayer(result, targetId);
    const gap = Number.isFinite(Number(options.gap)) ? Math.max(0, Number(options.gap)) : 28;
    const canvasWidth = Number(options.canvasWidth) || 1280;
    const canvasHeight = Number(options.canvasHeight) || 720;
    const keep = (value, min, max) => Math.min(max, Math.max(min, value));
    const setGeometry = (layer, geometry) => {
      Object.assign(layer, geometry);
      layer.x = keep(layer.x, -layer.width + 12, canvasWidth - 12);
      layer.y = keep(layer.y, -layer.height + 12, canvasHeight - 12);
    };
    const sideBySide = (mode) => {
      const selectedWidth = item.width;
      const rightX = reference.x + reference.width + gap;
      const leftX = reference.x - selectedWidth - gap;
      const x = rightX + selectedWidth <= canvasWidth - 12 ? rightX : leftX;
      const y = mode === "contextual-pair"
        ? reference.y + (reference.height - item.height) / 2
        : reference.y + (reference.height - item.height) / 2;
      setGeometry(item, { x, y });
      item.fragmentRole = mode === "contextual-pair" ? "supporting" : item.fragmentRole || "supporting";
    };

    if (relation === "focus-detail" || relation === "overall-detail") {
      const targetRole = relation === "focus-detail" ? "primary" : "primary";
      const detailWidth = Math.max(96, Math.round(reference.width * 0.38));
      const detailHeight = Math.max(72, Math.round(reference.height * 0.38));
      const x = reference.x + reference.width - detailWidth * 0.82;
      const y = reference.y + reference.height - detailHeight * 0.82;
      setGeometry(item, { x, y, width: detailWidth, height: detailHeight });
      item.fragmentRole = "detail";
      reference.fragmentRole = targetRole;
      item = getRelationLayer(result, selectedId);
      result.splice(result.findIndex((layer) => layer.id === item.id), 1);
      const targetIndex = result.findIndex((layer) => layer.id === targetId);
      result.splice(targetIndex + 1, 0, item);
    } else if (relation === "contextual-pair" || relation === "juxtaposition") {
      sideBySide(relation);
      if (relation === "juxtaposition") item.fragmentRole = "supporting";
      reference.fragmentRole = reference.fragmentRole || "primary";
    } else if (relation === "sequence") {
      const selectedWidth = item.width;
      let x = reference.x + reference.width + gap;
      if (x + selectedWidth > canvasWidth - 12) x = reference.x - selectedWidth - gap;
      setGeometry(item, {
        x,
        y: reference.y + (reference.height - item.height) / 2,
      });
      item.fragmentRole = "supporting";
      reference.fragmentRole = reference.fragmentRole || "primary";
    } else if (relation === "repetition") {
      setGeometry(item, {
        x: reference.x + reference.width * 0.32,
        y: reference.y + reference.height * 0.18,
      });
      item.fragmentRole = "repeated";
      const group = reference.relationshipGroupId || nextRelationshipGroup(result, "repeat");
      reference.relationshipGroupId = group;
      item.relationshipGroupId = group;
    } else if (relation === "overlap") {
      setGeometry(item, {
        x: reference.x + reference.width * 0.58,
        y: reference.y + reference.height * 0.18,
      });
      item.fragmentRole = "supporting";
      result.splice(result.findIndex((layer) => layer.id === item.id), 1);
      const targetIndex = result.findIndex((layer) => layer.id === targetId);
      result.splice(targetIndex + 1, 0, item);
    } else if (relation === "collision") {
      setGeometry(item, {
        x: reference.x + reference.width * 0.66,
        y: reference.y - reference.height * 0.16,
      });
      item.fragmentRole = "detail";
      result.splice(result.findIndex((layer) => layer.id === item.id), 1);
      const targetIndex = result.findIndex((layer) => layer.id === targetId);
      result.splice(targetIndex + 1, 0, item);
    } else if (relation === "contact-strip") {
      const images = getImageLayers(result);
      if (images.some((layer) => layer.locked)) {
        throw new Error("Unlock all image fragments before arranging a contact strip.");
      }
      const margin = 36;
      const stripGap = 16;
      const cellWidth = (canvasWidth - margin * 2 - stripGap * (images.length - 1)) / images.length;
      const cellHeight = Math.min(224, canvasHeight * 0.34);
      const top = (canvasHeight - cellHeight) / 2;
      const groupId = nextRelationshipGroup(result, "contact");
      images.forEach((layer, index) => {
        setGeometry(layer, {
          x: margin + index * (cellWidth + stripGap),
          y: top,
          width: cellWidth,
          height: cellHeight,
          imageFit: "contain",
          imageScale: 1,
          imageX: 50,
          imageY: 50,
        });
        layer.fragmentRole = index === 0 ? "primary" : "supporting";
        layer.compositionRelation = "contact-strip";
        layer.relationTargetId = index === 0 ? null : images[0].id;
        layer.relationshipGroupId = groupId;
        layer.relationshipOrder = index;
      });
      // The strip is a relationship of the whole image set; each layer records its order and common group.
      images.forEach((layer, index) => {
        layer.relationshipGroupId = groupId;
        layer.relationshipOrder = index;
        layer.relationTargetId = index === 0 ? null : images[0].id;
      });
      return { layers: result, selectedId, relation, targetId, groupId };
    }

    item.compositionRelation = relation;
    item.relationTargetId = targetId;
    item.relationshipNote = String(options.note || "");
    item.relationshipGroupId = item.relationshipGroupId || nextRelationshipGroup(result, relation);
    item.relationshipOrder = Math.max(0, result.findIndex((layer) => layer.id === item.id));
    reference.relationshipGroupId = item.relationshipGroupId;
    reference.relationshipNote = reference.relationshipNote || "";
    return { layers: result, selectedId, relation, targetId, groupId: item.relationshipGroupId };
  }

  function analyzeRelationships(layers, familyModel) {
    const images = getImageLayers(layers);
    const policy = getCompositionPolicy(familyModel);
    const warnings = [];
    const ids = new Set(images.map((layer) => layer.id));
    const dominant = images.filter((layer) => layer.fragmentRole === "primary");
    if (dominant.length > 1) warnings.push({
      code: "multiple-primary",
      message: "More than one fragment is marked primary; confirm that the competing hierarchy is intentional.",
      severity: "observation",
    });
    if (images.length > 1 && dominant.length === 0) warnings.push({
      code: "no-primary",
      message: "No primary fragment is declared; the composition has no recorded dominant source.",
      severity: "observation",
    });
    images.forEach((layer) => {
      const relation = layer.compositionRelation || "independent";
      if (relation === "independent") return;
      if (!policy.allowed.includes(relation)) warnings.push({
        code: "family-relation",
        layerId: layer.id,
        message: relation + " is outside the active family combination's relationship actions.",
        severity: "constraint",
      });
      if (layer.relationTargetId && !ids.has(layer.relationTargetId)) warnings.push({
        code: "missing-target",
        layerId: layer.id,
        message: "The relationship target no longer exists.",
        severity: "constraint",
      });
      if (relation === "repetition" && layer.relationTargetId) {
        const target = getRelationLayer(images, layer.relationTargetId);
        if (target && target.sourceId !== layer.sourceId) warnings.push({
          code: "repetition-source",
          layerId: layer.id,
          message: "Repetition instances must reference the same source asset.",
          severity: "constraint",
        });
      }
      const target = layer.relationTargetId && getRelationLayer(images, layer.relationTargetId);
      if (target) {
        const intersection = rectangleIntersection(layer, target);
        if (["overlap", "collision", "focus-detail", "overall-detail", "repetition"].includes(relation) && intersection.ratio <= 0.02) warnings.push({
          code: "expected-overlap",
          layerId: layer.id,
          message: "The recorded relationship expects visible overlap, but the fragment frames currently do not intersect.",
          severity: "observation",
        });
        if (["juxtaposition", "contextual-pair", "sequence"].includes(relation) && intersection.ratio > 0.2) warnings.push({
          code: "unexpected-overlap",
          layerId: layer.id,
          message: "These frames overlap substantially; consider whether this is still a side-by-side relationship.",
          severity: "observation",
        });
      }
    });
    const stripGroups = new Map();
    images.filter((layer) => layer.compositionRelation === "contact-strip").forEach((layer) => {
      const group = layer.relationshipGroupId || "missing-group:" + layer.id;
      if (!stripGroups.has(group)) stripGroups.set(group, []);
      stripGroups.get(group).push(layer);
    });
    stripGroups.forEach((members, groupId) => {
      const ordered = members.slice().sort((a, b) => Number(a.relationshipOrder || 0) - Number(b.relationshipOrder || 0));
      const orders = ordered.map((layer) => Number(layer.relationshipOrder || 0));
      const uniqueOrders = new Set(orders);
      const aligned = ordered.every((layer) =>
        Math.abs(layer.y - ordered[0].y) <= 1 &&
        Math.abs(layer.height - ordered[0].height) <= 1
      );
      const monotonic = ordered.every((layer, index) =>
        index === 0 || layer.x > ordered[index - 1].x
      );
      const separated = ordered.every((layer, index) =>
        index === 0 || ordered[index - 1].x + ordered[index - 1].width <= layer.x + 1
      );
      if (members.length < 2 || groupId.startsWith("missing-group:")) warnings.push({
        code: "incomplete-contact-strip",
        message: "A contact-strip relationship has no complete shared group.",
        severity: "constraint",
      });
      if (uniqueOrders.size !== orders.length || orders.some((value, index) => value !== index)) warnings.push({
        code: "contact-strip-order",
        message: "Contact-strip order metadata is missing, duplicated or discontinuous.",
        severity: "constraint",
      });
      if (!aligned || !monotonic || !separated) warnings.push({
        code: "contact-strip-drift",
        message: "Contact-strip frames no longer share a row or ascending order; manual departure is allowed, but review the group relationship.",
        severity: "observation",
      });
    });
    return warnings;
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
        if (!layer.compositionRelation) layer.compositionRelation = "independent";
        if (layer.relationTargetId === undefined) layer.relationTargetId = null;
        if (layer.relationshipGroupId === undefined) layer.relationshipGroupId = null;
        if (!Number.isFinite(Number(layer.relationshipOrder))) layer.relationshipOrder = sequence - 1;
        if (typeof layer.relationshipNote !== "string") layer.relationshipNote = "";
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
    getCompositionPolicy,
    applyRelationship,
    analyzeRelationships,
    rectangleIntersection,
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
