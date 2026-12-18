(() => {
  "use strict";
  const GROUPS = ["composition", "palette", "texture", "typography", "image"];
  const MODES = {
    neighbour: { groups: 1, intensity: 0.2, label: "Neighbour" },
    explore: { groups: 2, intensity: 0.48, label: "Explore" },
    remix: { groups: 3, intensity: 0.72, label: "Remix" },
    wild: { groups: 4, intensity: 1, label: "Wild" },
  };
  const SCOPES = [...GROUPS, "balanced", "relationships"];
  const TYPE_COMPOSITIONS = {
    anchored: { label: "Anchored", title: [0, 0, 1, "left"], support: [0, 0, 1, "left"], rule: 1 },
    offset: { label: "Offset", title: [16, -8, 0.92, "left"], support: [54, 14, 0.78, "left"], rule: 0.76 },
    stacked: { label: "Stacked", title: [0, 0, 0.7, "left"], support: [0, 26, 0.72, "left"], rule: 0.72 },
    counterpoint: { label: "Counterpoint", title: [0, 8, 0.98, "left"], support: [220, 20, 0.62, "right"], rule: 0.66 },
    centered: { label: "Centered", title: [0, -8, 0.98, "center"], support: [16, 14, 0.84, "center"], rule: 0.9 },
    loose: { label: "Loose", title: [-8, 12, 0.86, "left"], support: [14, 34, 0.78, "right"], rule: 0.54 },
  };
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function cleanState(source) {
    const { image, loadedImages, colors, materialPolicy, ...serializable } = source;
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
  function createApproximateContext() {
    let font = "400 16px sans-serif";
    return {
      get font() { return font; },
      set font(value) { font = String(value); },
      measureText(value) {
        const match = font.match(/(\d+(?:\.\d+)?)px/);
        const size = match ? Number(match[1]) : 16;
        let width = 0;
        const glyphs = CoverRenderer.graphemes ? CoverRenderer.graphemes(String(value)) : Array.from(String(value));
        glyphs.forEach((glyph) => {
          const code = glyph.codePointAt(0) || 0;
          const wide = (code >= 0x3000 && code <= 0x9fff) ||
            (code >= 0xf900 && code <= 0xfaff) ||
            (code >= 0x3040 && code <= 0x30ff) || code > 0x1f000;
          width += wide ? size : size * 0.55;
        });
        return { width };
      },
    };
  }
  function mutate(candidate, source, group, random, strength, mode) {
    const choose = (values, current) => pick(random, values, current);
    const direction = random() * 2 - 1;
    if (group === "composition") {
      if (mode === "neighbour") {
        candidate.microCompositionOffset = {
          x: Math.round(direction * (1 + strength * 5)),
          y: Math.round((random() * 2 - 1) * (1 + strength * 4)),
        };
      } else {
        candidate.layout = choose(["editorial", "specimen", "monument", "split", "signal"], source.layout);
        if (random() < 0.62 * strength + 0.18) candidate.alignment = choose(["left", "center", "right"], source.alignment);
      }
    } else if (group === "palette") {
      candidate.palette = choose(["unfixedNight", "deepMineral", "violetSulphur", "oxide"], source.palette);
    } else if (group === "texture") {
      if (mode === "neighbour") {
        candidate.texture = source.texture;
        candidate.density = clamp(Number(source.density ?? 0.18) + direction * (0.015 + strength * 0.055), 0, 0.7);
      } else {
        candidate.texture = choose(["grain", "grid", "lines", "none"], source.texture);
        candidate.density = candidate.texture === "none" ? 0 : Number((0.06 + random() * (0.18 + 0.62 * strength)).toFixed(2));
      }
    } else if (group === "typography") {
      if (mode === "neighbour") {
        candidate.titleScale = clamp(Number(source.titleScale || 1) + direction * (0.008 + strength * 0.025), 0.96, 1.04);
        candidate.titleTrackingAdjust = clamp(Number(source.titleTrackingAdjust || 0) + direction * (0.04 + strength * 0.1), -0.25, 0.25);
        candidate.supportTrackingAdjust = clamp(Number(source.supportTrackingAdjust || 0) + (random() * 2 - 1) * (0.04 + strength * 0.12), -0.3, 0.3);
      } else {
        candidate.titleTypeface = choose(["serif", "sans", "condensed", "mono"], source.titleTypeface || "serif");
        candidate.supportTypeface = choose(["serif", "sans", "mono"], source.supportTypeface || "serif");
        candidate.metaTypeface = choose(["mono", "sans"], source.metaTypeface || "mono");
        candidate.typeRhythm = choose(["balanced", "open", "compressed", "offbeat"], source.typeRhythm || "balanced");
        candidate.titleScale = clamp(Number(source.titleScale || 1) + direction * (0.06 + 0.18 * strength), 0.82, 1.22);
        candidate.supportScale = clamp(Number(source.supportScale || 1) + (random() * 2 - 1) * 0.08 * strength, 0.88, 1.12);
        candidate.titleTrackingAdjust = 0;
        candidate.supportTrackingAdjust = 0;
      }
    } else if (group === "image" && source.imageData) {
      if (mode === "neighbour") {
        candidate.imageTreatment = source.imageTreatment;
        candidate.imageScale = clamp(Number(source.imageScale || 1) + direction * (0.012 + strength * 0.04), 0.85, 1.25);
        candidate.imageX = clamp(Number(source.imageX ?? 50) + direction * (0.8 + strength * 3), 0, 100);
        candidate.imageY = clamp(Number(source.imageY ?? 50) + (random() * 2 - 1) * (0.8 + strength * 3), 0, 100);
      } else {
        candidate.imageTreatment = choose(["photo", "mono", "duotone", "invert"], source.imageTreatment);
        candidate.imageScale = clamp(Number(source.imageScale || 1) + direction * 0.22 * strength, 0.75, 1.7);
        candidate.imageX = clamp(Number(source.imageX ?? 50) + direction * 22 * strength, 0, 100);
        candidate.imageY = clamp(Number(source.imageY ?? 50) + (random() * 2 - 1) * 18 * strength, 0, 100);
      }
    }
  }
  function applyTypeComposition(layers, key) {
    const profile = TYPE_COMPOSITIONS[key] || TYPE_COMPOSITIONS.anchored;
    const title = layers.find((layer) => layer.id === "title");
    const support = layers.find((layer) => layer.id === "subtitle");
    const rule = layers.find((layer) => layer.id === "accent-rule");
    if (!title || !support) return;
    const titleBase = { x: title.x, y: title.y, width: title.width };
    const supportBase = { x: support.x, y: support.y, width: support.width };
    const [tdx, tdy, tw, ta] = profile.title;
    const [sdx, sdy, sw, sa] = profile.support;
    title.width = Math.round(titleBase.width * tw);
    title.x = Math.round(clamp(titleBase.x + tdx, 48, CoverRenderer.WIDTH - 48 - title.width));
    title.y = Math.round(clamp(titleBase.y + tdy, 48, CoverRenderer.HEIGHT - 270));
    title.style.align = ta;
    support.width = Math.round(supportBase.width * sw);
    support.x = Math.round(clamp(supportBase.x + sdx, 48, CoverRenderer.WIDTH - 48 - support.width));
    support.y = Math.round(clamp(supportBase.y + sdy, 48, CoverRenderer.HEIGHT - 116));
    support.style.align = sa;
    if (rule) {
      rule.width = Math.max(52, Math.round(108 * profile.rule));
      rule.x = ta === "center" ? title.x + (title.width - rule.width) / 2 :
        ta === "right" ? title.x + title.width - rule.width : title.x;
    }
  }
  function applyMicroCompositionOffset(layers, offset) {
    if (!offset) return;
    const ids = ["eyebrow", "title", "subtitle", "creditLine"];
    layers.forEach((layer) => {
      if (ids.includes(layer.id) || layer.id === "accent-rule") {
        layer.x += offset.x; layer.y += offset.y;
      } else if (layer.id === "image-source" || layer.id === "image-placeholder") {
        layer.x -= offset.x; layer.y += offset.y;
      }
    });
  }
  function ratioScore(value, target, tolerance) {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return Math.round(clamp(100 - Math.abs(value - target) / tolerance * 60, 0, 100));
  }
  function intervalScore(value, minimum, maximum) {
    if (!Number.isFinite(value) || value < 0) return 0;
    if (value < minimum) return Math.round(70 * value / Math.max(1, minimum));
    if (value <= maximum) return 100;
    return Math.round(clamp(100 - (value - maximum) * 0.35, 0, 100));
  }

  function evaluateCandidate(state, context) {
    const ctx = context || createApproximateContext();
    const layers = state.layers || [];
    const byId = (id) => layers.find((layer) => layer.id === id && layer.visible);
    const roles = [byId("title"), byId("subtitle"), byId("eyebrow"), byId("creditLine")].filter(Boolean);
    const reports = {};
    roles.forEach((layer) => { reports[layer.id] = CoverRenderer.measureTextLayout(ctx, layer); });
    const textOverflow = roles.filter((layer) => reports[layer.id] && reports[layer.id].overflow).map((layer) => layer.id);
    const safeAreaPolicy = CoverFamilies.getSafeAreaPolicy(
      state.familyProfile,
      state.safeAreaInsetPercent,
    );
    const marginX = CoverRenderer.WIDTH * safeAreaPolicy.insetPercent / 100;
    const marginY = CoverRenderer.HEIGHT * safeAreaPolicy.insetPercent / 100;
    const visibleText = layers.filter((layer) => layer.type === "text" && layer.visible !== false);
    const safeAreaContact = visibleText.filter((layer) =>
      layer.x < marginX || layer.y < marginY ||
      layer.x + layer.width > CoverRenderer.WIDTH - marginX ||
      layer.y + layer.height > CoverRenderer.HEIGHT - marginY
    ).map((layer) => layer.id);
    const notes = [];
    if (!roles.length) notes.push("No visible editorial text layers to inspect");
    if (textOverflow.length) notes.push("Text overflow: " + textOverflow.join(", "));
    if (safeAreaContact.length) notes.push(
      "Text crosses the " + safeAreaPolicy.insetPercent + "% family safe inset: " + safeAreaContact.join(", ")
    );
    return { textOverflow, safeAreaContact,
      safeAreaInsetPercent: safeAreaPolicy.insetPercent,
      titleLines: reports.title ? reports.title.lines.length : 0,
      supportLines: reports.subtitle ? reports.subtitle.lines.length : 0, notes };
  }

  function featureDistance(left, right) {
    const byId = (state, id) => (state.layers || []).find((layer) => layer.id === id) || {};
    const lt = byId(left.state, "title"), rt = byId(right.state, "title");
    const ls = byId(left.state, "subtitle"), rs = byId(right.state, "subtitle");
    const ltf = lt.style || {}, rtf = rt.style || {}, lsf = ls.style || {}, rsf = rs.style || {};
    const dimensions = [
      [Math.abs((lt.x || 0) - (rt.x || 0)) / CoverRenderer.WIDTH, 0.12],
      [Math.abs((lt.y || 0) - (rt.y || 0)) / CoverRenderer.HEIGHT, 0.10],
      [Math.abs((lt.width || 0) - (rt.width || 0)) / CoverRenderer.WIDTH, 0.10],
      [Math.abs((ls.x || 0) - (rs.x || 0)) / CoverRenderer.WIDTH, 0.12],
      [Math.abs((ls.y || 0) - (rs.y || 0)) / CoverRenderer.HEIGHT, 0.12],
      [Math.abs((ls.width || 0) - (rs.width || 0)) / CoverRenderer.WIDTH, 0.10],
      [Math.abs((Number(ltf.fontSize) || 0) - (Number(rtf.fontSize) || 0)) / 100, 0.07],
      [Math.abs((Number(lsf.fontSize) || 0) - (Number(rsf.fontSize) || 0)) / 45, 0.05],
      [ltf.align === rtf.align ? 0 : 1, 0.05],
      [lsf.align === rsf.align ? 0 : 1, 0.05],
      [left.state.typeComposition === right.state.typeComposition ? 0 : 1, 0.10],
      [left.state.typeRhythm === right.state.typeRhythm ? 0 : 0.4, 0.04],
    ];
    const total = dimensions.reduce((sum, item) => sum + item[1], 0);
    return dimensions.reduce((sum, item) => sum + clamp(item[0], 0, 1) * item[1], 0) / total;
  }

  function evaluateCandidateSet(candidates, context) {
    candidates.forEach((candidate) => { candidate.evaluation = evaluateCandidate(candidate.state, context); });
    candidates.forEach((candidate, index) => {
      const distances = candidates.filter((other, otherIndex) => otherIndex !== index)
        .map((other) => featureDistance(candidate, other));
      candidate.nearestStructuralDifference = distances.length ? Number(Math.min(...distances).toFixed(3)) : null;
    });
    // Seeded generation order is the comparison order; difference is descriptive, never a rank.
    return candidates;
  }


  const RELATIONSHIP_REASONS = {
    independent: "Remove the recorded pair relation and return the fragment to an independent editable state.",
    "focus-detail": "Test whether an inset detail adds information while retaining the larger source as context.",
    "overall-detail": "Compare an evidence-bearing overall view with a subordinate detail fragment.",
    "contextual-pair": "Keep two source frames distinct while testing their contextual relationship.",
    juxtaposition: "Place two source fragments side by side and test the meaning created by their adjacency.",
    repetition: "Repeat the same source asset to test recurrence without fabricating a second source.",
    overlap: "Create a partial intersection so the contact between fragments becomes part of the composition.",
    collision: "Test a stronger intersection and z-order conflict between the two source frames.",
    sequence: "Arrange the pair as adjacent entries in a reading sequence.",
    "contact-strip": "Arrange the complete fragment set as an ordered contact strip.",
  };
  const MUTATION_LABELS = {
    layout:"Layout", alignment:"Alignment", palette:"Palette", texture:"Texture", density:"Texture density",
    titleTypeface:"Title typeface", supportTypeface:"Supporting typeface", metaTypeface:"Metadata typeface",
    typeRhythm:"Type rhythm", typeComposition:"Type composition", titleScale:"Title scale",
    supportScale:"Supporting scale", titleTrackingAdjust:"Title tracking", supportTrackingAdjust:"Supporting tracking",
    imageTreatment:"Image treatment", imageScale:"Image scale", imageX:"Image focal X", imageY:"Image focal Y",
  };
  function sameValue(a,b) { return JSON.stringify(a) === JSON.stringify(b); }
  function describeStateMutations(source, candidate) {
    const changes = [];
    Object.keys(MUTATION_LABELS).forEach((key) => {
      if (!sameValue(source[key], candidate[key])) changes.push({
        kind:"parameter", path:key, label:MUTATION_LABELS[key],
        from:source[key] === undefined ? null : source[key], to:candidate[key] === undefined ? null : candidate[key],
      });
    });
    const layerFields = ["x","y","width","height","rotation","opacity","visible","locked","imageScale","imageX","imageY",
      "imageFit","imageTreatment","imageContrast","fragmentRole","compositionRelation","relationTargetId","relationshipGroupId","relationshipOrder"];
    const styleFields = ["fontSize","fontFamily","fontWeight","align","tracking","lineHeight","letterSpacing"];
    (source.layers || []).forEach((before) => {
      const after = (candidate.layers || []).find((item) => item.id === before.id);
      if (!after) return;
      layerFields.forEach((key) => {
        if (!sameValue(before[key],after[key])) changes.push({kind:"layer",path:"layers["+before.id+"]."+key,
          label:before.name+" / "+key,from:before[key] === undefined ? null : before[key],to:after[key] === undefined ? null : after[key]});
      });
      styleFields.forEach((key) => {
        const from = before.style && before.style[key], to = after.style && after.style[key];
        if (!sameValue(from,to)) changes.push({kind:"layer-style",path:"layers["+before.id+"].style."+key,
          label:before.name+" / "+key,from:from === undefined ? null : from,to:to === undefined ? null : to});
      });
    });
    return changes;
  }
  function familyDescriptor(source) {
    const model=source.familyProfile || {}, primary=model.primaryFamily || "archive-plate";
    return {primary,secondary:model.secondaryFamily || null,
      label:(model.profiles && model.profiles[primary] && model.profiles[primary].name) || primary};
  }
  function layerSnapshot(layer,layers) {
    return layer ? {relation:layer.compositionRelation || "independent",role:layer.fragmentRole || "supporting",
      x:Number(layer.x||0),y:Number(layer.y||0),width:Number(layer.width||0),height:Number(layer.height||0),
      zOrder:Math.max(0,(layers||[]).findIndex((item)=>item.id===layer.id))} : null;
  }
  function relationshipPairs(source,options,images) {
    const byId=(id)=>images.find((layer)=>layer.id===id)||null;
    const chosen=byId(options.selectedId)||byId(source.selectedLayerId);
    if(chosen) {
      const target=byId(options.targetId)||byId(chosen.relationTargetId)||images.find((layer)=>layer.id!==chosen.id)||null;
      return target ? [{selectedId:chosen.id,targetId:target.id}] : [];
    }
    const pairs=[];
    for(let i=0;i<images.length;i++) for(let j=i+1;j<images.length;j++) pairs.push({selectedId:images[j].id,targetId:images[i].id});
    return pairs;
  }
  function relationVariants(relation) {
    if(["juxtaposition","contextual-pair","sequence"].includes(relation)) return [{gap:16},{gap:32},{gap:56}];
    if(["focus-detail","overall-detail","repetition"].includes(relation)) return [{scaleFactor:.82},{scaleFactor:1},{scaleFactor:1.18}];
    if(["overlap","collision"].includes(relation)) return [{offsetX:-.08,offsetY:0},{offsetX:0,offsetY:0},{offsetX:.08,offsetY:.05}];
    return [{}];
  }
  function adjustRelationshipVariant(layers,selectedId,targetId,relation,variant) {
    const item=layers.find((layer)=>layer.id===selectedId&&layer.type==="image");
    const target=layers.find((layer)=>layer.id===targetId&&layer.type==="image");
    if(!item||!target||!variant) return;
    if(variant.scaleFactor&&variant.scaleFactor!==1) {
      const width=Math.max(48,Math.round(item.width*variant.scaleFactor));
      const height=Math.max(48,Math.round(item.height*variant.scaleFactor));
      const x=["focus-detail","overall-detail"].includes(relation)?target.x+target.width-width*.82:
        relation==="repetition"?target.x+target.width*.32:item.x+(item.width-width)/2;
      const y=["focus-detail","overall-detail"].includes(relation)?target.y+target.height-height*.82:
        relation==="repetition"?target.y+target.height*.18:item.y+(item.height-height)/2;
      item.width=width; item.height=height;
      item.x=Math.max(-width+12,Math.min(1268,x)); item.y=Math.max(-height+12,Math.min(708,y));
    }
    if(Number.isFinite(variant.offsetX)||Number.isFinite(variant.offsetY)) {
      item.x=Math.max(-item.width+12,Math.min(1268,item.x+target.width*Number(variant.offsetX||0)));
      item.y=Math.max(-item.height+12,Math.min(708,item.y+target.height*Number(variant.offsetY||0)));
    }
  }
  function generateRelationshipCandidates(sourceState,options={}) {
    if(!globalThis.CoverFragments) throw new Error("Relationship studies require the fragment relationship engine.");
    const count=[4,6,8,12].includes(Number(options.count))?Number(options.count):6;
    const source=cleanState(sourceState);
    const seed=(Math.abs(Math.trunc(Number(options.seed??source.seed)||1))>>>0)||1;
    const images=CoverFragments.getImageLayers(source.layers);
    if(images.length<2) throw new Error("Relationship studies need at least two image fragments.");
    const policy=CoverFragments.getCompositionPolicy(source.familyProfile);
    const pairs=relationshipPairs(source,options,images).filter((pair)=>{
      const selected=images.find((item)=>item.id===pair.selectedId),target=images.find((item)=>item.id===pair.targetId);
      return selected&&target&&selected.id!==target.id&&!selected.locked&&!target.locked;
    });
    if(!pairs.length) throw new Error("Choose two different unlocked image fragments for the relationship study.");
    const combinations=[];
    pairs.forEach((pair)=>{
      const selected=images.find((item)=>item.id===pair.selectedId),current=selected.compositionRelation||"independent";
      policy.allowed.forEach((relation)=>{
        if(relation===current) return;
        if(relation==="repetition") {
          const target=images.find((item)=>item.id===pair.targetId);
          if(!target||target.sourceId!==selected.sourceId) return;
        }
        if(relation==="contact-strip"&&images.some((item)=>item.locked)) return;
        relationVariants(relation).forEach((variant)=>combinations.push({...pair,relation,variant}));
      });
    });
    if(!combinations.length) throw new Error("No compatible relationship alternatives are available for this family and fragment pair.");
    const ordered=shuffle(CoverRenderer.seededRandom(seed),combinations);
    const parentId="parent-"+String(source.seed||seed),family=familyDescriptor(source);
    return ordered.slice(0,count).map((combo,index)=>{
      const before=CoverRenderer.clone(source.layers||[]);
      const prepared=CoverRenderer.clone(source.layers||[]);
      const selected=prepared.find((item)=>item.id===combo.selectedId);
      if(selected) {
        selected.compositionRelation="independent"; selected.relationTargetId=null;
        selected.relationshipGroupId=null; selected.relationshipOrder=0; selected.relationshipNote="";
      }
      let layers;
      if(combo.relation==="independent") layers=prepared;
      else {
        const result=CoverFragments.applyRelationship(prepared,{
          selectedId:combo.selectedId,targetId:combo.targetId,relation:combo.relation,policy,
          note:RELATIONSHIP_REASONS[combo.relation]||"Relationship alternative generated for comparison.",
          gap:combo.variant.gap,
        });
        layers=result.layers;
        adjustRelationshipVariant(layers,combo.selectedId,combo.targetId,combo.relation,combo.variant);
      }
      const state=cleanState(source); state.layers=layers; state.selectedLayerId=combo.selectedId;
      const beforeSelected=before.find((item)=>item.id===combo.selectedId);
      const afterSelected=layers.find((item)=>item.id===combo.selectedId);
      const changedFragments=CoverFragments.getImageLayers(layers).filter((layer)=>{
        const original=before.find((item)=>item.id===layer.id);
        return original&&!sameValue(
          [original.x,original.y,original.width,original.height,original.fragmentRole,original.compositionRelation,original.relationTargetId,original.relationshipGroupId,original.relationshipOrder],
          [layer.x,layer.y,layer.width,layer.height,layer.fragmentRole,layer.compositionRelation,layer.relationTargetId,layer.relationshipGroupId,layer.relationshipOrder]
        );
      }).map((layer)=>layer.id);
      const mutation={kind:"relationship",path:"layers["+combo.selectedId+"].compositionRelation",
        selectedId:combo.selectedId,targetId:combo.relation==="independent"?null:combo.targetId,
        action:combo.relation,label:policy.labels[combo.relation]||combo.relation,
        from:layerSnapshot(beforeSelected,before),to:layerSnapshot(afterSelected,layers),changedFragments,
        variant:CoverRenderer.clone(combo.variant),
        reason:RELATIONSHIP_REASONS[combo.relation]||"Compare an alternate relation between authentic source fragments."};
      const candidate={id:"candidate-"+(index+1),studyIndex:index+1,
        mode:MODES[options.mode]?MODES[options.mode].label:"Relationship study",
        state,changes:["relationships"],mutations:[mutation],parentId,family,
        preserve:["source asset identity","fragment provenance","editable text","factual metadata","family selection"],
        studyNote:""};
      candidate.evaluation=evaluateCandidate(state,options.context||createApproximateContext());
      return candidate;
    });
  }
  function remixCandidate(candidate,options={}) {
    if(!candidate||!candidate.state) return [];
    const seed=(Math.abs(Math.trunc(Number(options.seed??candidate.state.seed)||1))>>>0)||1;
    const relationship=(candidate.changes||[]).includes("relationships");
    const scope=relationship?"relationships":
      ((candidate.changes||[]).find((group)=>SCOPES.includes(group)&&group!=="balanced")||"balanced");
    const mutation=(candidate.mutations||[]).find((item)=>item.kind==="relationship");
    return generateCandidates(candidate.state,{
      count:[4,6,8,12].includes(Number(options.count))?Number(options.count):4,
      mode:options.mode||"remix",scope,strength:options.strength??.65,seed,
      selectedId:mutation&&mutation.selectedId,targetId:mutation&&mutation.targetId,context:options.context,
    });
  }

  function generateCandidates(sourceState, options = {}) {
    const count = [4, 6, 8, 12].includes(Number(options.count)) ? Number(options.count) : 6;
    const mode = MODES[options.mode] ? options.mode : "explore";
    const scope = SCOPES.includes(options.scope) ? options.scope : "balanced";
    if (scope === "relationships") return generateRelationshipCandidates(sourceState, options);
    const strength = clamp(Number(options.strength ?? 0.45), 0, 1);
    const source = cleanState(sourceState);
    if (options.seed !== undefined) source.seed = Number(options.seed) || source.seed;
    const baseSeed = (Math.abs(Math.trunc(Number(source.seed) || 1)) >>> 0) || 1;
    const compositionKeys = Object.keys(TYPE_COMPOSITIONS);
    const eligible = scope === "balanced"
      ? GROUPS.filter((group) => (group !== "image" || Boolean(source.imageData)) && (mode !== "neighbour" || group !== "palette"))
      : [scope].filter((group) => group !== "image" || Boolean(source.imageData));
    const candidates = Array.from({ length: count }, (_, index) => {
      const random = CoverRenderer.seededRandom((baseSeed + Math.imul(index + 1, 0x9e3779b1)) >>> 0);
      const candidate = cleanState(source);
      candidate.seed = Math.max(1, Math.floor(random() * 999999999));
      const shuffled = shuffle(random, eligible);
      const groups = scope === "balanced" ? Math.max(1, Math.min(shuffled.length, MODES[mode].groups)) : 1;
      const changes = shuffled.slice(0, groups);
      const amount = mode === "neighbour" ? strength : Math.min(1, strength * 0.72 + MODES[mode].intensity * 0.48);
      changes.forEach((group) => mutate(candidate, source, group, random, amount, mode));
      if (scope === "typography" && mode !== "neighbour") {
        const rhythms = ["offbeat", "open", "compressed", "balanced"];
        const displayFaces = ["sans", "serif", "condensed", "mono"];
        const supportFaces = ["serif", "sans", "mono"];
        candidate.typeRhythm = rhythms[index % rhythms.length];
        candidate.titleTypeface = displayFaces[index % displayFaces.length];
        candidate.supportTypeface = supportFaces[(index * 2) % supportFaces.length];
        candidate.metaTypeface = index % 3 === 0 ? "sans" : "mono";
        candidate.typeComposition = compositionKeys[index % compositionKeys.length];
      } else if (changes.includes("typography") && mode !== "neighbour") {
        candidate.typeComposition = pick(random, compositionKeys, source.typeComposition || "anchored");
      } else {
        candidate.typeComposition = source.typeComposition || "anchored";
      }
      candidate.layers = (source.layers || []).length
        ? CoverRenderer.clone(source.layers)
        : CoverRenderer.createDefaultLayers(candidate);
      if (changes.includes("image")) {
        const imageLayers = candidate.layers.filter((layer) => layer.type === "image");
        const profileModel = source.familyProfile || {};
        const ids = [profileModel.primaryFamily, profileModel.secondaryFamily].filter(Boolean);
        const perFragment = ids.length > 0 && ids.every((id) =>
          profileModel.profiles && profileModel.profiles[id] &&
          profileModel.profiles[id].materials && profileModel.profiles[id].materials.perFragmentTreatment === true
        );
        const targets = perFragment ? imageLayers.slice(0, 1) : imageLayers;
        targets.forEach((layer) => {
          layer.imageTreatment = candidate.imageTreatment || layer.imageTreatment;
          layer.imageScale = candidate.imageScale ?? layer.imageScale;
          layer.imageX = candidate.imageX ?? layer.imageX;
          layer.imageY = candidate.imageY ?? layer.imageY;
        });
      }
      applyTypeComposition(candidate.layers, candidate.typeComposition);
      applyMicroCompositionOffset(candidate.layers, candidate.microCompositionOffset);
      delete candidate.microCompositionOffset;
      candidate.selectedLayerId = "title";
      delete candidate.marker;
      candidate.typographicSignature = [
        candidate.typeComposition, candidate.titleTypeface || "serif",
        candidate.supportTypeface || "serif", candidate.metaTypeface || "mono",
        candidate.typeRhythm || "balanced",
      ].join(":");
      const item = { id: "candidate-" + (index + 1), studyIndex: index + 1, mode: MODES[mode].label, state: candidate, changes };
      item.parentId = "parent-" + String(source.seed || baseSeed);
      item.family = familyDescriptor(source);
      item.preserve = ["source asset identity", "editable text", "factual metadata", "family selection", "unchanged fragment records"];
      item.mutations = describeStateMutations(source, candidate);
      item.studyNote = "";
      return item;
    });
    return evaluateCandidateSet(candidates, options.context || createApproximateContext());
  }
  const API = { MODES, SCOPES, TYPE_COMPOSITIONS, generateCandidates, generateRelationshipCandidates, remixCandidate, evaluateCandidate, evaluateCandidateSet, featureDistance, describeStateMutations };
  globalThis.CoverVariation = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
