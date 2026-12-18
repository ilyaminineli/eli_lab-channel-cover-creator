(() => {
  "use strict";

  const SCHEMA_VERSION = 1;
  const FAMILY_IDS = ["archive-plate", "collage", "document"];

  const DEFAULT_PROFILES = {
    "archive-plate": {
      schemaVersion: SCHEMA_VERSION,
      id: "archive-plate",
      name: "Archive Plate",
      profileVersion: "1.0.0",
      thesis: "Present a genuine image as a recorded, examined or situated fragment.",
      rationale: "Source fidelity, purposeful plate geometry, sparse annotation and meaningful negative space.",
      source: {
        preferredKinds: ["video-frame", "creator-artwork", "photograph", "scan"],
        acceptedKinds: ["video-frame", "creator-artwork", "photograph", "scan"],
        fidelity: "preserve-source",
        multiplicity: "one-dominant-fragment",
        preserveOriginal: true,
        provenanceRequired: true,
        generativeReconstruction: false,
      },
      framing: {
        modes: ["contextual", "isolated-detail", "full-figure-or-object"],
        cropReversible: true,
        preserveAspectByDefault: true,
        frameRole: "archival-support-or-observation-plate",
      },
      composition: {
        relations: ["figure-ground", "border-ownership", "negative-space", "annotation-to-image", "frame-as-support"],
        relationshipActions: ["focus-detail", "contextual-pair", "juxtaposition"],
        roleLabels: { primary: "Primary source", supporting: "Context", detail: "Detail" },
        softPreferences: ["one-dominant-source", "purposeful-margins", "restrained-indexing"],
        allowedDepartures: ["competing-figure-ground", "asymmetry", "intentional-crop", "annotation-interruption"],
      },
      typography: {
        roles: {
          display: { use: "optional", function: "work-title-or-lyric", placements: ["marginal", "vertical", "over-image", "outside-plate"] },
          supporting: { use: "optional", function: "translation-or-secondary-phrase" },
          details: { use: "optional", function: "verified-credit-or-index" },
        },
        stackRequired: false,
        annotationCanLead: true,
        textCanBeOmitted: true,
      },
      palette: {
        approach: "source-led-paper-and-ink-when-useful",
        relationships: ["near-white-and-ink", "warm-paper-and-neutral-ink", "source-preserving-chromatic"],
        fixedHexPalette: false,
        avoidUniversalColourMeaning: true,
      },
      materials: {
        permittedTreatments: ["source-preserving-tonal-map", "threshold-study", "reversible-crop", "restrained-registration"],
        sourceImageTreatments: ["photo", "mono"],
        fragmentMaterials: ["source"],
        allowSourceContrast: true,
        overlayTextures: ["none"],
        imageFits: ["cover", "contain"],
        recommendedImageFit: "cover",
        cropMustBeExplicit: false,
        avoidAsDefaults: ["artificial-grain", "bloom", "sharpening", "invented-border", "automatic-colour-grade"],
        perFragmentTreatment: false,
        preserveSourceSurface: true,
      },
      metadata: {
        requiredInProject: ["source-provenance"],
        optionalOnCover: ["work-title", "lyric-annotation", "performer-credit", "date-or-index"],
        prohibited: ["invented-archive-number", "unverified-provenance", "fabricated-interface-label"],
        renderAutomatically: false,
      },
      locks: {
        defaults: { sourceIdentity: true, factualMetadata: true, transcribedText: true, sourceSurface: true },
        userOverridable: ["crop", "scale", "position", "annotation-placement", "tonal-treatment"],
      },
      mutation: {
        sourceRelation: ["contextual", "isolated-detail", "full-figure-or-object"],
        composition: ["crop", "scale", "position", "orientation", "negative-space", "annotation-relation", "frame-relation"],
        materials: ["source-preserving-tonal-map", "threshold-study", "restrained-registration"],
        intensity: { neighbour: "micro", explore: "bounded", remix: "relational", wild: "explicit-departure" },
      },
      technical: {
        sourceMustRemainRecoverable: true,
        provenanceMustSurviveExport: true,
        factualTextMustNotBeAltered: true,
        safeArea: {
          insetPercent: 6,
          rationale: "A little more room protects sparse plate annotation and preserves deliberate negative space.",
        },
        thumbnailSizes: [320, 160],
      },
      examples: ["EXP-002 Archive Plate / さよならもなく / genuine video frame and lyric annotation"],
      authorNotes: "",
    },
    collage: {
      schemaVersion: SCHEMA_VERSION,
      id: "collage",
      name: "Collage",
      profileVersion: "1.0.0",
      thesis: "Assemble meaning through juxtaposition, recurrence, interruption and material contact.",
      rationale: "Authentic fragments remain identifiable while their relations create a new reading.",
      source: {
        preferredKinds: ["video-frame", "creator-artwork", "photograph", "scan", "typography-fragment", "approved-fragment"],
        acceptedKinds: ["video-frame", "creator-artwork", "photograph", "scan", "typography-fragment", "approved-fragment"],
        fidelity: "preserve-fragment-identity",
        multiplicity: "multiple-purposeful-fragments",
        preserveOriginal: true,
        provenanceRequired: true,
        generativeReconstruction: false,
      },
      framing: {
        modes: ["juxtaposition", "overlap", "contact-sheet", "fragment-sequence", "interruption"],
        cropReversible: true,
        preserveAspectByDefault: false,
        frameRole: "visible-assembly-boundary",
      },
      composition: {
        relations: ["juxtaposition", "grouping", "repetition", "overlap", "interruption", "negative-space", "figure-ground-conflict"],
        relationshipActions: ["juxtaposition", "repetition", "overlap", "collision", "sequence"],
        roleLabels: { primary: "Dominant fragment", supporting: "Supporting fragment", detail: "Detail", repeated: "Repeated motif" },
        softPreferences: ["each-fragment-adds-information", "dominant-supporting-relation", "visible-joins-when-meaningful"],
        allowedDepartures: ["collision", "abrupt-scale-shift", "misregistration", "asymmetry", "high-density", "sparse-tension", "cue-conflict"],
      },
      typography: {
        roles: {
          display: { use: "optional", function: "title-lyric-or-image-fragment", placements: ["overprint", "marginal", "cropped", "embedded", "interrupting"] },
          supporting: { use: "optional", function: "translation-caption-or-counterpoint" },
          details: { use: "optional", function: "credit-or-source-note" },
        },
        stackRequired: false,
        annotationCanLead: true,
        textCanBeOmitted: true,
        typographyCanBeMaterialFragment: true,
      },
      palette: {
        approach: "source-and-material-led-plural",
        relationships: ["source-preserving-chromatic", "monochrome-with-oxide", "paper-ink-and-mineral", "mixed-source-colour"],
        fixedHexPalette: false,
        avoidUniversalColourMeaning: true,
      },
      materials: {
        permittedTreatments: ["per-fragment-tonal-treatment", "paper-edge", "ink-overprint", "photocopy", "scan-boundary", "registration-shift", "source-specific-grain"],
        sourceImageTreatments: ["photo", "mono", "duotone", "invert"],
        fragmentMaterials: ["source", "photocopy", "grain"],
        allowSourceContrast: true,
        overlayTextures: ["none"],
        imageFits: ["cover", "contain"],
        recommendedImageFit: "cover",
        cropMustBeExplicit: false,
        avoidAsDefaults: ["uniform-glitch-overlay", "indiscriminate-scratches", "decorative-tape", "fabricated-message-ui"],
        perFragmentTreatment: true,
        preserveSourceSurface: true,
      },
      metadata: {
        requiredInProject: ["fragment-provenance"],
        optionalOnCover: ["work-title", "lyric", "fragment-caption", "source-credit"],
        prohibited: ["fabricated-message", "false-documentary-evidence", "invented-source-attribution"],
        renderAutomatically: false,
      },
      locks: {
        defaults: { sourceIdentity: true, fragmentProvenance: true, factualMetadata: true, requiredText: true },
        userOverridable: ["fragment-selection", "crop", "scale", "position", "order", "overlap", "material-treatment"],
      },
      mutation: {
        sourceRelation: ["single-fragment", "multiple-fragments", "repeated-fragment", "contact-strip", "sequence"],
        composition: ["selection", "scale", "crop", "position", "overlap", "repetition", "orientation", "order", "density", "interruption"],
        materials: ["paper-edge", "ink-overprint", "photocopy", "scan-boundary", "registration-shift", "per-fragment-treatment"],
        intensity: { neighbour: "micro", explore: "relational", remix: "recombine", wild: "collision-and-controlled-rudeness" },
      },
      technical: {
        sourceMustRemainRecoverable: true,
        provenanceMustSurviveExport: true,
        factualTextMustNotBeAltered: true,
        safeArea: {
          insetPercent: 3,
          rationale: "A tighter inset allows purposeful edge contact and dense fragment arrangements.",
        },
        thumbnailSizes: [320, 160],
      },
      examples: ["Film-strip juxtaposition", "Photocopy paste-up", "Sparse fragment collision"],
      authorNotes: "",
    },
    document: {
      schemaVersion: SCHEMA_VERSION,
      id: "document",
      name: "Document",
      profileVersion: "1.0.0",
      thesis: "Present the work as a record, index or evidence-bearing page.",
      rationale: "Genuine documentation, verified captions, provenance and information-bearing page structure.",
      source: {
        preferredKinds: ["installation-view", "performance-photograph", "actual-interface-capture", "location-record", "object-photograph", "video-frame"],
        acceptedKinds: ["installation-view", "performance-photograph", "actual-interface-capture", "location-record", "object-photograph", "video-frame"],
        fidelity: "documentary-source-preservation",
        multiplicity: "single-or-evidence-sequence",
        preserveOriginal: true,
        provenanceRequired: true,
        generativeReconstruction: false,
      },
      framing: {
        modes: ["documentary-image", "overall-detail-context", "contact-strip", "page-field"],
        cropReversible: true,
        preserveAspectByDefault: true,
        frameRole: "information-bearing-page-structure",
      },
      composition: {
        relations: ["image-caption", "overall-detail-context", "sequence", "grid", "margin", "indexing", "source-to-record"],
        relationshipActions: ["overall-detail", "sequence", "contact-strip", "juxtaposition"],
        roleLabels: { primary: "Overall view", supporting: "Evidence fragment", detail: "Detail", repeated: "Sequence entry" },
        softPreferences: ["factual-separation", "caption-legibility", "clear-provenance"],
        allowedDepartures: ["asymmetric-page", "dense-index", "fragmented-contact-sheet", "unusual-column-relationship"],
      },
      typography: {
        roles: {
          display: { use: "optional", function: "work-or-document-title", placements: ["page-heading", "caption-band", "marginal"] },
          supporting: { use: "optional", function: "verified-context-or-summary" },
          details: { use: "contextual", function: "caption-date-place-medium-provenance" },
        },
        stackRequired: false,
        annotationCanLead: false,
        textCanBeOmitted: false,
        factualCaptionsRequiredWhenUsed: true,
      },
      palette: {
        approach: "document-and-source-led",
        relationships: ["source-preserving-colour", "paper-and-ink-when-authentic", "neutral-information-contrast"],
        fixedHexPalette: false,
        avoidUniversalColourMeaning: true,
      },
      materials: {
        permittedTreatments: ["reversible-crop", "source-faithful-resize", "caption-panel", "page-grid"],
        sourceImageTreatments: ["photo"],
        fragmentMaterials: ["source"],
        allowSourceContrast: false,
        overlayTextures: ["none"],
        imageFits: ["contain", "cover"],
        recommendedImageFit: "contain",
        cropMustBeExplicit: true,
        avoidAsDefaults: ["synthetic-distress", "brand-colour-grade", "fake-stamps", "invented-archival-texture"],
        perFragmentTreatment: false,
        preserveSourceSurface: true,
      },
      metadata: {
        requiredInProject: ["source-provenance", "verified-factual-captions"],
        optionalOnCover: ["work-title", "date", "place", "medium", "performer", "project", "sequence"],
        prohibited: ["invented-date", "invented-venue", "invented-attendee", "fake-institutional-approval", "unverified-technical-value"],
        renderAutomatically: false,
      },
      locks: {
        defaults: { factualMetadata: true, attribution: true, sourceIdentity: true, sourceAspectRatio: true },
        userOverridable: ["reversible-crop", "caption-position", "grid", "sequence", "page-hierarchy"],
      },
      mutation: {
        sourceRelation: ["single-image", "overall-detail-context", "contact-strip", "sequence"],
        composition: ["information-hierarchy", "caption-position", "grid", "margin", "column", "crop", "sequence", "index-density"],
        materials: ["source-faithful-resize", "reversible-crop", "caption-panel", "page-grid"],
        intensity: { neighbour: "micro", explore: "information-relations", remix: "page-reorganisation", wild: "experimental-page-structure-with-facts-locked" },
      },
      technical: {
        sourceMustRemainRecoverable: true,
        provenanceMustSurviveExport: true,
        factualTextMustNotBeAltered: true,
        sourceAspectRatioLockedByDefault: true,
        safeArea: {
          insetPercent: 5,
          rationale: "A moderate page margin supports captions and index-like structure while remaining adjustable.",
        },
        thumbnailSizes: [320, 160],
      },
      examples: ["Installation view with verified caption", "Overall/detail/context page", "Documentary contact strip"],
      authorNotes: "",
    },
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function mergeMissing(base, incoming) {
    if (!isRecord(base) || !isRecord(incoming)) return clone(incoming === undefined ? base : incoming);
    const result = clone(base);
    Object.keys(incoming).forEach((key) => {
      result[key] = isRecord(result[key]) && isRecord(incoming[key])
        ? mergeMissing(result[key], incoming[key])
        : clone(incoming[key]);
    });
    return result;
  }

  function assertFamilyId(id) {
    if (!FAMILY_IDS.includes(id)) {
      throw new Error("Unknown family: " + String(id));
    }
    return id;
  }

  function normalizeProfile(profile, id) {
    assertFamilyId(id);
    const result = isRecord(profile)
      ? mergeMissing(DEFAULT_PROFILES[id], profile)
      : clone(DEFAULT_PROFILES[id]);
    result.id = id;
    result.schemaVersion = SCHEMA_VERSION;
    result.name = String(result.name || DEFAULT_PROFILES[id].name);
    result.rationale = String(result.rationale || "");
    result.authorNotes = String(result.authorNotes || "");
    return result;
  }

  function validateProfile(profile, expectedId) {
    if (!isRecord(profile)) throw new Error("Profile must be a JSON object.");
    assertFamilyId(expectedId || profile.id);
    if (profile.id !== (expectedId || profile.id)) throw new Error("Profile ID cannot be changed.");
    if (!String(profile.name || "").trim()) throw new Error("Profile name is required.");
    if (!String(profile.thesis || "").trim()) throw new Error("Profile thesis is required.");
    ["source", "framing", "composition", "typography", "palette", "materials", "metadata", "locks", "mutation", "technical"].forEach((key) => {
      if (!isRecord(profile[key])) throw new Error("Profile section is missing or invalid: " + key);
    });
    if (!Array.isArray(profile.examples)) throw new Error("Profile examples must be an array.");
    const safeArea = profile.technical.safeArea;
    if (!isRecord(safeArea) || !Number.isFinite(Number(safeArea.insetPercent)) ||
        Number(safeArea.insetPercent) < 0 || Number(safeArea.insetPercent) > 20 ||
        !String(safeArea.rationale || "").trim()) {
      throw new Error("Profile safe-area guidance must include a 0–20% inset and rationale.");
    }
    if (!isRecord(profile.source) || typeof profile.source.preserveOriginal !== "boolean") {
      throw new Error("Profile source preservation rule is required.");
    }
    if (!isRecord(profile.metadata) || typeof profile.metadata.renderAutomatically !== "boolean") {
      throw new Error("Profile metadata rendering rule is required.");
    }
    return true;
  }

  function normalizeProjectModel(value, fallbackPrimary) {
    const input = isRecord(value) ? value : {};
    const requestedPrimary = input.primaryFamily || fallbackPrimary || "archive-plate";
    const primaryFamily = FAMILY_IDS.includes(requestedPrimary) ? requestedPrimary : "archive-plate";
    const secondary = input.secondaryFamily;
    const secondaryFamily = FAMILY_IDS.includes(secondary) && secondary !== primaryFamily
      ? secondary
      : null;
    const savedProfiles = isRecord(input.profiles) ? input.profiles : {};
    const profiles = {};
    FAMILY_IDS.forEach((id) => {
      profiles[id] = normalizeProfile(savedProfiles[id], id);
    });
    return {
      schemaVersion: SCHEMA_VERSION,
      primaryFamily,
      secondaryFamily,
      hybridNote: String(input.hybridNote || ""),
      projectNotes: String(input.projectNotes || ""),
      profiles,
    };
  }

  function createProjectModel(primaryFamily) {
    return normalizeProjectModel({ primaryFamily: primaryFamily || "archive-plate" });
  }

  function getProfile(model, familyId) {
    const id = assertFamilyId(familyId || (model && model.primaryFamily));
    const normalized = normalizeProjectModel(model, id);
    return normalized.profiles[id];
  }

  function setPrimaryFamily(model, familyId) {
    const next = normalizeProjectModel(model);
    next.primaryFamily = assertFamilyId(familyId);
    if (next.secondaryFamily === next.primaryFamily) next.secondaryFamily = null;
    return next;
  }

  function setSecondaryFamily(model, familyId) {
    const next = normalizeProjectModel(model);
    if (familyId === null || familyId === undefined || familyId === "" || familyId === "none") {
      next.secondaryFamily = null;
    } else {
      const id = assertFamilyId(familyId);
      next.secondaryFamily = id === next.primaryFamily ? null : id;
    }
    return next;
  }

  function updateProfile(model, familyId, patch) {
    const next = normalizeProjectModel(model);
    const id = assertFamilyId(familyId);
    if (!isRecord(patch)) throw new Error("Profile changes must be a JSON object.");
    next.profiles[id] = normalizeProfile(mergeMissing(next.profiles[id], patch), id);
    validateProfile(next.profiles[id], id);
    return next;
  }

  function replaceProfile(model, familyId, replacement) {
    const next = normalizeProjectModel(model);
    const id = assertFamilyId(familyId);
    validateProfile(replacement, id);
    next.profiles[id] = normalizeProfile(replacement, id);
    return next;
  }

  function serializeProjectModel(model) {
    return clone(normalizeProjectModel(model));
  }

  const SUPPORTED_IMAGE_TREATMENTS = ["photo", "mono", "duotone", "invert"];
  const SUPPORTED_OVERLAY_TEXTURES = ["none", "grain", "grid", "lines"];
  const SUPPORTED_FRAGMENT_MATERIALS = ["source", "photocopy", "grain"];
  const SUPPORTED_IMAGE_FITS = ["cover", "contain"];
  const SUPPORTED_SOURCE_KINDS = [
    "unclassified", "video-frame", "creator-artwork", "photograph", "scan",
    "typography-fragment", "approved-fragment", "installation-view",
    "performance-photograph", "actual-interface-capture", "location-record",
    "object-photograph",
  ];

  function intersection(values) {
    if (!values.length) return [];
    return values[0].filter((value) => values.every((list) => list.includes(value)));
  }

  function getEffectiveMaterialPolicy(model, overrideRequested = false, overrideReason = "") {
    const normalized = normalizeProjectModel(model);
    const familyIds = [normalized.primaryFamily, normalized.secondaryFamily]
      .filter((id, index, list) => Boolean(id) && list.indexOf(id) === index);
    const profiles = familyIds.map((id) => normalized.profiles[id]);
    const materials = profiles.map((profile) => profile.materials || {});
    const source = profiles.map((profile) => profile.source || {});
    const overrideActive = overrideRequested === true &&
      String(overrideReason || "").trim().length >= 8;
    const allowedImageTreatments = intersection(materials.map((item) =>
      Array.isArray(item.sourceImageTreatments) ? item.sourceImageTreatments : ["photo"]
    ));
    const allowedOverlayTextures = intersection(materials.map((item) =>
      Array.isArray(item.overlayTextures) ? item.overlayTextures : ["none"]
    ));
    const allowedFragmentMaterials = intersection(materials.map((item) =>
      Array.isArray(item.fragmentMaterials) ? item.fragmentMaterials : ["source"]
    ));
    const perFragmentTreatment = materials.every((item) => item.perFragmentTreatment === true);
    const allowedImageFits = intersection(materials.map((item) =>
      Array.isArray(item.imageFits) ? item.imageFits : ["contain"]
    ));
    const allowedSourceKinds = intersection(source.map((item) =>
      Array.isArray(item.acceptedKinds) ? item.acceptedKinds : []
    ));
    const allowSourceContrast = materials.every((item) => item.allowSourceContrast === true);
    const cropMustBeExplicit = materials.some((item) => item.cropMustBeExplicit === true);
    return {
      families: familyIds,
      allowedImageTreatments: overrideActive ? SUPPORTED_IMAGE_TREATMENTS.slice() : allowedImageTreatments,
      allowedFragmentMaterials: overrideActive ? SUPPORTED_FRAGMENT_MATERIALS.slice() : allowedFragmentMaterials,
      perFragmentTreatment: overrideActive || perFragmentTreatment,
      allowedOverlayTextures: overrideActive ? SUPPORTED_OVERLAY_TEXTURES.slice() : allowedOverlayTextures,
      allowedImageFits: overrideActive ? SUPPORTED_IMAGE_FITS.slice() : allowedImageFits,
      allowedSourceKinds: overrideActive ? SUPPORTED_SOURCE_KINDS.slice(1) : allowedSourceKinds,
      allowSourceContrast: overrideActive || allowSourceContrast,
      cropMustBeExplicit,
      recommendedImageFit: normalized.profiles[normalized.primaryFamily].materials.recommendedImageFit || "cover",
      overrideRequested: Boolean(overrideRequested),
      overrideActive,
      overrideNeedsReason: Boolean(overrideRequested) && !overrideActive,
      globalTextureExplanation: "Global overlays affect the whole canvas, not individual source fragments. They remain unavailable until the renderer can apply material treatments per fragment.",
    };
  }

  function getSafeAreaPolicy(model, overrideInsetPercent = null) {
    const normalized = normalizeProjectModel(model);
    const familyIds = [normalized.primaryFamily, normalized.secondaryFamily]
      .filter((id, index, list) => Boolean(id) && list.indexOf(id) === index);
    const recommendations = familyIds.map((id) => {
      const profile = normalized.profiles[id];
      return {
        id,
        name: profile.name,
        insetPercent: Number(profile.technical.safeArea.insetPercent),
        rationale: String(profile.technical.safeArea.rationale || ""),
      };
    });
    const recommendedInsetPercent = recommendations.reduce(
      (largest, item) => Math.max(largest, item.insetPercent), 0
    );
    const hasOverride = overrideInsetPercent !== null &&
      overrideInsetPercent !== undefined && overrideInsetPercent !== "";
    const requested = hasOverride ? Number(overrideInsetPercent) : NaN;
    const overrideActive = hasOverride && Number.isFinite(requested) &&
      requested >= 0 && requested <= 20;
    return {
      families: familyIds,
      recommendations,
      recommendedInsetPercent,
      insetPercent: overrideActive ? requested : recommendedInsetPercent,
      isHybrid: familyIds.length > 1,
      isOverride: overrideActive,
      overrideInvalid: hasOverride && !overrideActive,
    };
  }

  function createSourceRecord(input = {}) {
    const value = isRecord(input) ? input : {};
    const fileName = value.fileName == null ? "" : String(value.fileName);
    const byteSize = Number(value.byteSize);
    const width = Number(value.width);
    const height = Number(value.height);
    return {
      id: String(value.id || "source-image-1"),
      kind: SUPPORTED_SOURCE_KINDS.includes(value.kind) ? value.kind : "unclassified",
      fileName,
      mimeType: value.mimeType == null ? "" : String(value.mimeType),
      byteSize: Number.isFinite(byteSize) && byteSize >= 0 ? byteSize : null,
      lastModified: Number.isFinite(Number(value.lastModified)) && Number(value.lastModified) > 0
        ? Number(value.lastModified) : null,
      width: Number.isFinite(width) && width > 0 ? width : null,
      height: Number.isFinite(height) && height > 0 ? height : null,
      retention: "embedded-original",
      provenanceStatus: value.provenanceStatus ||
        (fileName ? "file-metadata-recorded" : "unrecorded-legacy"),
      sourceNote: String(value.sourceNote || ""),
    };
  }

  function validateSourceKind(kind, policy) {
    if (kind === "unclassified") return true;
    return Boolean(policy && policy.allowedSourceKinds.includes(kind));
  }

  const API = {
    SCHEMA_VERSION,
    FAMILY_IDS: FAMILY_IDS.slice(),
    DEFAULT_PROFILES: clone(DEFAULT_PROFILES),
    clone,
    normalizeProfile,
    normalizeProjectModel,
    createProjectModel,
    getProfile,
    setPrimaryFamily,
    setSecondaryFamily,
    updateProfile,
    replaceProfile,
    validateProfile,
    serializeProjectModel,
    SUPPORTED_IMAGE_TREATMENTS: SUPPORTED_IMAGE_TREATMENTS.slice(),
    SUPPORTED_OVERLAY_TEXTURES: SUPPORTED_OVERLAY_TEXTURES.slice(),
    SUPPORTED_IMAGE_FITS: SUPPORTED_IMAGE_FITS.slice(),
    SUPPORTED_FRAGMENT_MATERIALS: SUPPORTED_FRAGMENT_MATERIALS.slice(),
    SUPPORTED_SOURCE_KINDS: SUPPORTED_SOURCE_KINDS.slice(),
    getEffectiveMaterialPolicy,
    getSafeAreaPolicy,
    createSourceRecord,
    validateSourceKind,
  };

  globalThis.CoverFamilies = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
