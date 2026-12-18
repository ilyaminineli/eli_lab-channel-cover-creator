(() => {
  "use strict";
  const GROUPS = ["composition", "palette", "texture", "typography", "image"];
  const MODES = {
    neighbour: { groups: 1, intensity: 0.2, label: "Neighbour" },
    explore: { groups: 2, intensity: 0.48, label: "Explore" },
    remix: { groups: 3, intensity: 0.72, label: "Remix" },
    wild: { groups: 4, intensity: 1, label: "Wild" },
  };
  const SCOPES = [...GROUPS, "balanced"];
  function cleanState(source) {
    const { image, colors, ...serializable } = source;
    return CoverRenderer.clone(serializable);
  }
  function pick(random, values, current) {
    const options = values.filter((value) => value !== current);
    const pool = options.length ? options : values;
    return pool[Math.floor(random() * pool.length)];
  }
  function shuffle(random, values) {
    const out=[...values];
    for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
    return out;
  }
  function mutate(candidate, source, group, random, strength) {
    const choose=(values,current)=>pick(random,values,current);
    if(group==="composition"){
      candidate.layout=choose(["editorial","specimen","monument","split","signal"],source.layout);
      if(random()<0.62*strength+0.18) candidate.alignment=choose(["left","center","right"],source.alignment);
    }else if(group==="palette"){
      candidate.palette=choose(["unfixedNight","deepMineral","violetSulphur","oxide"],source.palette);
    }else if(group==="texture"){
      candidate.texture=choose(["grain","grid","lines","none"],source.texture);
      candidate.density=candidate.texture==="none"?0:Number((0.06+random()*(0.18+0.62*strength)).toFixed(2));
    }else if(group==="typography"){
      candidate.typeface=choose(["serif","mono","sans","condensed"],source.typeface);
      candidate.titleScale=Math.max(0.72,Math.min(1.32,Number(source.titleScale||1)+(random()*2-1)*(0.08+0.26*strength)));
    }else if(group==="image"&&source.imageData){
      candidate.imageTreatment=choose(["photo","mono","duotone","invert"],source.imageTreatment);
      candidate.imageScale=Math.max(0.75,Math.min(1.7,Number(source.imageScale||1)+(random()*2-1)*0.22*strength));
      candidate.imageX=Math.max(0,Math.min(100,Number(source.imageX??50)+(random()*2-1)*22*strength));
      candidate.imageY=Math.max(0,Math.min(100,Number(source.imageY??50)+(random()*2-1)*18*strength));
    }
  }
  function generateCandidates(sourceState, options={}) {
    const count=[4,6,8,12].includes(Number(options.count))?Number(options.count):6;
    const mode=MODES[options.mode]?options.mode:"explore";
    const scope=SCOPES.includes(options.scope)?options.scope:"balanced";
    const strength=Math.max(0,Math.min(1,Number(options.strength??0.45)));
    const source=cleanState(sourceState);
    const seedBase=(Math.abs(Math.trunc(Number(source.seed)||1))>>>0)||1;
    const eligible=scope==="balanced"?GROUPS.filter(g=>g!=="image"||Boolean(source.imageData)):[scope].filter(g=>g!=="image"||Boolean(source.imageData));
    return Array.from({length:count},(_,i)=>{
      const random=CoverRenderer.seededRandom((seedBase+Math.imul(i+1,0x9e3779b1))>>>0);
      const candidate=cleanState(source);
      candidate.seed=Math.max(1,Math.floor(random()*999999999));
      const shuffled=shuffle(random,eligible);
      const groupCount=scope==="balanced"?Math.max(1,Math.min(shuffled.length,MODES[mode].groups)):1;
      const changes=shuffled.slice(0,groupCount);
      const amount=Math.min(1,strength*0.72+MODES[mode].intensity*0.48);
      changes.forEach(group=>mutate(candidate,source,group,random,amount));
      candidate.layers=CoverRenderer.createDefaultLayers(candidate);
      candidate.selectedLayerId="title";
      delete candidate.marker;
      return {id:`candidate-${i+1}`,mode:MODES[mode].label,state:candidate,changes};
    });
  }
  const api={MODES,SCOPES,generateCandidates};
  globalThis.CoverVariation=api;
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
})();
