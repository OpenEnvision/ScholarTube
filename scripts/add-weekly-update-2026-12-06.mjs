import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const date='2026-12-06',root=new URL('../',import.meta.url);
const file=n=>new URL(n,root);
const read=async n=>JSON.parse(await fs.readFile(file(n),'utf8'));
const write=(n,v)=>fs.writeFile(file(n),JSON.stringify(v,null,2)+'\n');
const picks=[
  [
    "svGRZtwuUs4",
    "Diyi Yang",
    "Course",
    "Agent",
    14,
    "Prompt injection, safety and guardrails for agents."
  ],
  [
    "kx6314HoVPI",
    "John Yang",
    "Course",
    "Agent",
    15,
    "Coding-agent architecture using SWE-agent and Claude Code."
  ],
  [
    "qGPH0rxoBwE",
    "Diyi Yang",
    "Course",
    "Agent",
    16,
    "Designing proactive agents and deciding when to act."
  ],
  [
    "heiGKFgvJvk",
    "Carlos Jimenez; Alex Wettig; John Yang",
    "Talk",
    "Agent",
    0,
    "Stanford guest lecture on building and validating SWE-bench."
  ],
  [
    "rkByitBwAQo",
    "Stanford CME295 course staff",
    "Course",
    "Agent",
    8,
    "Graduate lecture on diffusion language models."
  ],
  [
    "QBcx9Zemeek",
    "Aakanksha Chowdhery",
    "Interview",
    "Agent",
    0,
    "Stanford Q&A on self-improving agents."
  ],
  [
    "_uyN-ie7L9g",
    "CJ Avilla",
    "Talk",
    "Agent",
    0,
    "Anthropic presentation on trust in autonomous agent actions."
  ],
  [
    "u-Gy1PQ4dYw",
    "Philip Kiely",
    "Talk",
    "Agent",
    0,
    "Baseten presentation on inference bottlenecks for coding agents."
  ],
  [
    "hUCn9ZnXujQ",
    "Tejas Kumar",
    "Course",
    "Agent",
    0,
    "IBM hands-on walkthrough building a coding-agent harness from an empty loop."
  ],
  [
    "OU0iA4Xo3Xw",
    "Ross Cefalu; Dex Horthy",
    "Course",
    "Agent",
    0,
    "Factory workshop on delegating coding work and reviewing agent decisions and checks."
  ],
  [
    "wyM8cSv85hk",
    "Lauren Tan; Matt Palmer",
    "Interview",
    "Agent",
    0,
    "Latent Space discussion of always-on agents and bots."
  ],
  [
    "lpfenT47boI",
    "LangChain education team",
    "Course",
    "Agent",
    0,
    "Short tutorial on retrieval and memory for agent context."
  ],
  [
    "BZt_s9OpsB0",
    "LangChain education team",
    "Course",
    "Agent",
    1,
    "Opening lesson on building and deploying managed agents. Only lesson 1 is collected."
  ],
  [
    "rz5eV70xtvM",
    "Jeannette Bohg",
    "Talk",
    "Robotics",
    0,
    "Stanford research seminar on physical reasoning, active experimentation and contact sensing."
  ],
  [
    "BV1NbC3zNEZW",
    "EspressoOcean",
    "Course",
    "Vision",
    130,
    "Creator tutorial on light fields and refocusing.",
    "Computer Vision 130: Light Fields and Refocusing",
    "EspressoOcean"
  ],
  [
    "BV1K4C3ziEbt",
    "EspressoOcean",
    "Course",
    "Vision",
    131,
    "Creator tutorial on photo tourism and spatial navigation through internet photographs.",
    "Computer Vision 131: Photo Tourism and Photosynth",
    "EspressoOcean"
  ],
  [
    "BV1yDCgzcEv8",
    "EspressoOcean",
    "Course",
    "Vision",
    132,
    "Creator tutorial on generative models for controllable novel-view synthesis.",
    "Computer Vision 132: Generative Models for Novel-View Synthesis",
    "EspressoOcean"
  ],
  [
    "BV1yDCgzcEUF",
    "EspressoOcean",
    "Course",
    "Vision",
    133,
    "Creator tutorial on image-based rendering for VR and free-viewpoint video.",
    "Computer Vision 133: Image-Based Rendering for VR and Video",
    "EspressoOcean"
  ],
  [
    "BV1yDCgzcE5X",
    "EspressoOcean",
    "Course",
    "Vision",
    134,
    "Creator recap of 3D reconstruction and novel-view synthesis.",
    "Computer Vision 134: From Pixels to Fields",
    "EspressoOcean"
  ]
];
const manifest='data/weekly_sources_'+date+'.json';
if(process.argv.includes('--capture')){
 const sources=[];
 for(const [videoId,...choice] of picks){
  const s=await read('outputs/research-'+date+'/'+videoId+'.json');
  assert(s.title && (videoId.startsWith('BV') || s.playability==='OK'));
  sources.push({videoId,...s,choice,source:videoId.startsWith('BV')?'https://api.bilibili.com/x/web-interface/view?bvid='+videoId:'https://www.youtube.com/watch?v='+videoId,checkedOn:date});
 }
 await write(manifest,sources);
}
const sources=await read(manifest),old=await read('data/scholar_tube_resources.json');
const keys=new Set(old.map(r=>r.videoId)),urls=new Set(old.map(r=>r.url.replace(/\/$/,'')));
let nextId=Math.max(...old.map(r=>+r.id.slice(3)));const additions=[];
for(const s of sources){
 assert(s.publishedAt>='2026-11-30'&&s.publishedAt<=date);
 assert(!/jepa|pangu|盘古/i.test(s.title));
 if(keys.has(s.videoId))continue;
 const [speaker,section,focusArea,order,note,title,channel]=s.choice,yt=!s.videoId.startsWith('BV');
 const url=yt?'https://www.youtube.com/watch?v='+s.videoId:'https://www.bilibili.com/video/'+s.videoId+'/';
 assert(!urls.has(url.replace(/\/$/,'')));
 const cs=s.title.includes('CS329Z')&&section==='Course',cme=s.title.includes('CME295'),latent=s.channel==='Latent Space';
 let seriesId=cs?'stanford-cs329z-autumn-2026':cme?'stanford-cme295-autumn-2026':latent?'latent-space-interviews':'';
 let seriesTitle=cs?'Stanford CS329Z: Agentic AI (Autumn 2026)':cme?'Stanford CME295: Transformers and LLMs (Autumn 2026)':latent?'Latent Space Interviews':'';
 if(s.videoId==='BV1Em1jz5Eq1'){seriesId='feng-3d-vision-quick-start';seriesTitle='3D Vision Quick Start by Feng';}
 if(s.channel==='EspressoOcean'){seriesId='espresso-ocean-szeliski-cv';seriesTitle='Computer Vision: From Pixels to 3D Reconstruction';}
 if(s.videoId==='BZt_s9OpsB0'){seriesId='langchain-building-deploying-managed-agents';seriesTitle='LangChain Academy: Building and Deploying Managed Agents';}
const format=section==='Course'?'Technical Lecture':section==='Interview'?'Technical Interview':'Technical Talk';
 const collectionNote=s.channel==='EspressoOcean'?' Collected lessons include 104 and 130–134; not the complete course.':'';
 const row={id:'ST-'+ ++nextId,section,domain:({'Agent':'AI Agents / Engineering','World Model':'World Models / Predictive Intelligence','Vision':'Computer Vision','Robotics':'Robotics / Embodied AI'})[focusArea],
 keywords:focusArea+'; '+speaker,language:yt?'English':'Chinese',title:title||s.title,speaker,channel:channel||s.channel,format,
 durationMinutes:Math.max(1,Math.round(s.durationSeconds/60)),url,platform:yt?'YouTube':'Bilibili',viewCount:s.views,
 sourceTier:s.videoId==='BV11B1TzbE7J'?'C | Community Selection':'A | Official / Original Creator / Organizer',
 recommendation:['rz5eV70xtvM','hUCn9ZnXujQ','svGRZtwuUs4'].includes(s.videoId)?'Core':'Recommended',
 status:'Verified',collectedOn:date,notes:note+collectionNote+' Public '+(yt?'YouTube watch-page':'Bilibili video-detail')+' metadata checked. Playback and subtitles were not tested.',
 videoId:s.videoId,focusArea,publishedAt:s.publishedAt,subtitleLanguages:[],subtitleTracks:[],subtitlesVerified:false,
 subtitleVerificationScope:'Subtitle availability not checked',metadataVerifiedVia:s.source,metadataVerificationStatus:'Verified',
 lastVerifiedAt:date,lastVerificationAttemptAt:date,metadataVerificationError:'',publishedAtVerified:true,
 seriesId,seriesTitle,seriesOrder:seriesId?(order||Number(s.publishedAt.replaceAll('-',''))):''};
 assert(!/[\u4e00-\u9fff]/.test(row.title+row.speaker+row.channel));additions.push(row);keys.add(s.videoId);
}
for(const r of old)if(r.id==='ST-1654')r.notes=r.notes.replace('Only lesson 104 is collected; not the complete course.','Collected lessons now include 104 and 130–134; not the complete course.');
const rows=[...old,...additions],csv=file('data/scholar_tube_resources.csv');
if(additions.length){
 const prefix=(await fs.readFile(csv,'utf8')).replace('Only lesson 104 is collected; not the complete course.','Collected lessons now include 104 and 130–134; not the complete course.'),cols=prefix.replace(/^\uFEFF/,'').split(/\r?\n/)[0].split(',');
 const esc=v=>{const t=Array.isArray(v)?v.join('; '):String(v??'');return /[",\r\n]/.test(t)?'"'+t.replaceAll('"','""')+'"':t;};
 await write('data/scholar_tube_resources.json',rows);
 await fs.writeFile(csv,prefix+(prefix.endsWith('\n')?'':'\n')+additions.map(r=>cols.map(k=>esc(r[k])).join(',')).join('\n')+'\n');
}
const batch=rows.filter(r=>r.collectedOn===date&&sources.some(s=>s.videoId===r.videoId));
assert.equal(batch.length,picks.length);
assert.deepEqual(rows.filter(r=>r.seriesId==='stanford-cs329z-autumn-2026').map(r=>r.seriesOrder),Array.from({length:16},(_,i)=>i+1));
const count=k=>batch.reduce((m,r)=>(m[r[k]]=(m[r[k]]||0)+1,m),{});
const summary={updatedOn:date,uploadWindow:['2026-11-30',date],baseCount:rows.length-batch.length,addedCount:batch.length,newTotal:rows.length,removedCount:0,
 addedIds:batch.map(r=>r.id),addedPlatforms:count('platform'),addedSections:count('section'),addedFocusAreas:count('focusArea'),
 backfills:batch.filter(r=>r.publishedAt<'2026-11-30').map(r=>({id:r.id,publishedAt:r.publishedAt,title:r.title})),
 verification:'Primary YouTube watch-page and Bilibili detail metadata checked. Playback and subtitles not tested. Andrea Tagliasacchi seminar excluded: watch metadata unavailable.',
 seriesPolicy:'CS329Z lectures 14–16 extend existing series 1–13. Guest seminar remains a Talk. CME295 lecture 8 extends its existing 2026 series. Bilibili lessons 130–134 share the existing EspressoOcean series with lesson 104; collection is incomplete.'};
await write('data/weekly_update_'+date+'.json',summary);console.log(JSON.stringify(summary,null,2));
