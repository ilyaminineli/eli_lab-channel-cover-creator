const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const Engine=require("../assets/renderer.js");
const Families=require("../assets/family-profiles.js");
const Fragments=require("../assets/fragments.js");
const Variation=require("../assets/variation.js");
const makeImage=(id,sourceId,x,y,extra={})=>({id,name:id,type:"image",sourceId,x,y,width:360,height:260,
  visible:true,locked:false,opacity:1,imageScale:1,imageFit:"cover",imageX:50,imageY:50,
  fragmentRole:"supporting",fragmentNote:"",compositionRelation:"independent",relationTargetId:null,
  relationshipGroupId:null,relationshipOrder:0,relationshipNote:"",fragmentMaterial:"source",...extra});
const family=(primary,secondary=null)=>{let model=Families.createProjectModel(primary);if(secondary)model=Families.setSecondaryFamily(model,secondary);return model;};
const base={seed:4172,palette:"unfixedNight",layout:"editorial",texture:"none",density:.18,
 titleTypeface:"serif",supportTypeface:"serif",metaTypeface:"mono",typeRhythm:"balanced",typeComposition:"anchored",
 titleScale:1,supportScale:1,titleTrackingAdjust:0,supportTrackingAdjust:0,imageTreatment:"photo",imageScale:1,imageX:50,imageY:50,
 imageData:null,imageSources:{
 "source-a":{dataUrl:"data:image/png;base64,AAA",sourceRecord:{id:"source-a",kind:"photograph",retention:"embedded-original"}},
 "source-b":{dataUrl:"data:image/png;base64,BBB",sourceRecord:{id:"source-b",kind:"video-frame",retention:"embedded-original"}}},
 familyProfile:family("archive-plate"),title:"さよならもなく",subtitle:"WITHOUT FAREWELL",eyebrow:"eli_lab",
 creditLine:"知声 (Chis-A) / VoiSona",metadata:{videoId:"rVqvWdMbQkU",title:"Original work"},selectedLayerId:"title"};
base.layers=[
 {id:"background",name:"Background",type:"rect",x:0,y:0,width:1280,height:720,visible:true,locked:true},
 makeImage("image-source","source-a",100,110,{fragmentRole:"primary"}),
 makeImage("fragment-2","source-b",640,160),
 makeImage("fragment-3","source-a",230,430,{width:240,height:180}),
 ...Engine.createDefaultLayers(base).filter(layer=>["title","subtitle","eyebrow","creditLine","accent-rule"].includes(layer.id)),
];
const original=Engine.clone(base),opts={count:8,mode:"explore",scope:"relationships",seed:9123};
const first=Variation.generateCandidates(base,opts),second=Variation.generateCandidates(base,opts);
assert.equal(first.length,8);assert.deepEqual(first,second);
assert.deepEqual(first.map(item=>item.studyIndex),[1,2,3,4,5,6,7,8]);
assert.ok(first.every(item=>item.rank===undefined&&item.parentId==="parent-4172"));
assert.ok(first.every(item=>item.family.primary==="archive-plate"&&item.mutations[0].kind==="relationship"));
assert.ok(first.every(item=>Array.isArray(item.evaluation.textOverflow)));
assert.deepEqual(base,original,"Generation leaves the authored parent untouched");
for(const candidate of first){
 const change=candidate.mutations[0];
 assert.ok(["focus-detail","contextual-pair","juxtaposition"].includes(change.action));
 assert.ok(change.from&&change.to&&change.from.zOrder!==undefined&&change.to.zOrder!==undefined);
 assert.ok(Array.isArray(change.changedFragments)&&change.reason.length>20);
 assert.deepEqual(Fragments.getImageLayers(candidate.state.layers).map(layer=>[layer.id,layer.sourceId]).sort((a,b)=>a[0].localeCompare(b[0])),
  Fragments.getImageLayers(base.layers).map(layer=>[layer.id,layer.sourceId]).sort((a,b)=>a[0].localeCompare(b[0])),
  "Reordering for z-order must not change the fragment/source identity set");
 assert.equal(candidate.state.title,base.title);assert.equal(candidate.state.subtitle,base.subtitle);
 assert.deepEqual(candidate.state.metadata,base.metadata);assert.equal(candidate.state.familyProfile.primaryFamily,"archive-plate");
}
const hybrid=Engine.clone(base);hybrid.familyProfile=family("collage","document");
const hybridCandidates=Variation.generateCandidates(hybrid,{count:8,scope:"relationships",seed:33,selectedId:"fragment-2",targetId:"image-source"});
assert.ok(hybridCandidates.length>0);
assert.ok(hybridCandidates.every(item=>["juxtaposition","sequence"].includes(item.mutations[0].action)));
assert.ok(hybridCandidates.every(item=>item.mutations[0].selectedId==="fragment-2"&&item.mutations[0].targetId==="image-source"));
const collage=Engine.clone(base);collage.familyProfile=family("collage");
const repetitions=Variation.generateCandidates(collage,{count:12,scope:"relationships",seed:71})
 .filter(item=>item.mutations[0].action==="repetition");
assert.ok(repetitions.length>0);
repetitions.forEach(item=>{
 const mutation=item.mutations[0],selected=item.state.layers.find(layer=>layer.id===mutation.selectedId),
 target=item.state.layers.find(layer=>layer.id===mutation.targetId);
 assert.equal(selected.sourceId,target.sourceId);
});
const locked=Engine.clone(base);locked.layers.find(layer=>layer.id==="image-source").locked=true;
assert.throws(()=>Variation.generateCandidates(locked,{count:6,scope:"relationships",selectedId:"fragment-2",targetId:"image-source"}),/unlocked/);
const parentCopy=Engine.clone(base),remix=Variation.remixCandidate(first[0],{count:4,seed:421,strength:.6});
assert.ok(remix.length>0);assert.ok(remix.every(item=>item.mutations.length===1));assert.deepEqual(base,parentCopy);
assert.equal(first[0].state.layers.find(layer=>layer.id===first[0].mutations[0].selectedId).compositionRelation,first[0].mutations[0].action);
const broken=Engine.clone(base),title=broken.layers.find(layer=>layer.id==="title");
title.width=8;title.height=12;title.style.fontSize=110;title.style.minFontSize=90;
const report=Variation.evaluateCandidate(broken);
assert.ok(report.textOverflow.includes("title"));assert.ok(Array.isArray(report.safeAreaContact));
assert.equal(report.quality,undefined);assert.equal(report.overall,undefined);
const app=fs.readFileSync(path.join(__dirname,"..","assets","app.js"),"utf8");
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
for (const token of ["renderVariationStudy", "CoverVariation.generateCandidates", "applyVariation"]) {
  assert.ok(app.includes(token), "Quick generation keeps the comparison engine wired: " + token);
}
for (const token of ['id="randomise"', 'id="generateAgain"', 'id="variationGallery"', 'id="variationResults"', 'Generate 4 cover directions', 'Use this cover', 'Fine-tune / manual controls']) {
  assert.ok(html.includes(token), "Quick generator UI is missing: " + token);
}
for (const token of ['id="studyPreviewScale"', 'id="toggleStudyExcluded"', 'id="restoreStudyParent"', 'id="studySummary"', 'id="familyProfileJson"', 'id="variationMode"', 'id="variationScope"']) {
  assert.ok(!html.includes(token), "Study-engine control should not be exposed in the default UI: " + token);
}
console.log("M5.5 engine checks passed: relationship studies, family intersection, exact mutations, parent preservation and deterministic comparisons.");
