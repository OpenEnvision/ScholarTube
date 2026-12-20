import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const date='2026-12-20',root=new URL('../',import.meta.url);
const file=n=>new URL(n,root);
const read=async n=>JSON.parse(await fs.readFile(file(n),'utf8'));
const write=(n,v)=>fs.writeFile(file(n),JSON.stringify(v,null,2)+'\n');
const picks=[
  [
    "sL-8eK8qtrY",
    "Nima Fazeli",
    "Talk",
    "Robotics",
    0,
    "University of Michigan research seminar on vision, tactile sensing and dexterous manipulation. Organizer: https://montrealrobotics.ca/robotlearningseries/"
  ],
  [
    "SX1e13JPYvA",
    "Harrison Chase; Julia Schottenstein",
    "Interview",
    "Agent",
    0,
    "LangChain interview on agent engineering, shared infrastructure and the boundaries between agent roles."
  ],
  [
    "5AC_gIAjrtg",
    "Mike Cannon-Brookes",
    "Interview",
    "Agent",
    0,
    "Atlassian CEO discussion of enterprise agent adoption, delegation and the limits of fully autonomous software factories. Business figures and forecasts are speaker claims."
  ],
  [
    "ENfIOhcxbWg",
    "Jakub Hojsan",
    "Course",
    "Agent",
    0,
    "Exa hands-on workshop combining search, memory, browser tools and messaging in a personal agent."
  ],
  [
    "WROpppUJ_Hc",
    "LangChain team",
    "Course",
    "Agent",
    0,
    "Technical walkthrough of using Raven-1 to inspect and evaluate coding-agent traces."
  ],
  [
    "uAgMfRIM4Wg",
    "LangChain education team",
    "Course",
    "Agent",
    0,
    "Short explanation of fixed-task benchmarks for comparing agent models and versions."
  ],
  [
    "BV1dNU9zEEVS",
    "Re-TikaRa",
    "Course",
    "Vision",
    1,
    "Creator overview of YOLO architecture, bounding boxes, confidence thresholds, IoU and mAP. Conceptual introduction, not a coding lab. Only lesson 1 is collected.",
    "Computer Vision 1: How YOLO Produces Boxes and Classes",
    "Re-TikaRa"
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
 assert(s.publishedAt>='2026-12-17'&&s.publishedAt<=date);
 assert(!/jepa|pangu|盘古/i.test(s.title));
 if(keys.has(s.videoId))continue;
 const [speaker,section,focusArea,order,note,title,channel]=s.choice,yt=!s.videoId.startsWith('BV');
 const url=yt?'https://www.youtube.com/watch?v='+s.videoId:'https://www.bilibili.com/video/'+s.videoId+'/';
 assert(!urls.has(url.replace(/\/$/,'')));
 const cs=s.title.includes('CS329Z')&&section==='Course',cme=s.title.includes('CME295'),latent=s.channel==='Latent Space';
 let seriesId=cs?'stanford-cs329z-autumn-2026':cme?'stanford-cme295-autumn-2026':latent?'latent-space-interviews':'';
 let seriesTitle=cs?'Stanford CS329Z: Agentic AI (Autumn 2026)':cme?'Stanford CME295: Transformers and LLMs (Autumn 2026)':latent?'Latent Space Interviews':'';
 if(s.videoId==='BV1Em1jz5Eq1'){seriesId='feng-3d-vision-quick-start';seriesTitle='3D Vision Quick Start by Feng';}
 if(s.videoId==='BV1rQ1uztE35'){seriesId='espresso-ocean-szeliski-cv';seriesTitle='Computer Vision: From Pixels to 3D Reconstruction';}
 if(s.videoId==='BV1dNU9zEEVS'){seriesId='retikara-computer-vision';seriesTitle='Computer Vision by Re-TikaRa';}
 const format=section==='Course'?'Technical Lecture':section==='Interview'?'Technical Interview':'Technical Talk';
 const row={id:'ST-'+ ++nextId,section,domain:({'Agent':'AI Agents / Engineering','World Model':'World Models / Predictive Intelligence','Vision':'Computer Vision','Robotics':'Robotics / Embodied AI'})[focusArea],
 keywords:focusArea+'; '+speaker,language:yt?'English':'Chinese',title:title||s.title,speaker,channel:channel||s.channel,format,
 durationMinutes:Math.max(1,Math.round(s.durationSeconds/60)),url,platform:yt?'YouTube':'Bilibili',viewCount:s.views,
 sourceTier:!yt?'C | Community Selection':'A | Official / Original Creator / Organizer',
 recommendation:['sL-8eK8qtrY','SX1e13JPYvA'].includes(s.videoId)?'Core':'Recommended',
 status:'Verified',collectedOn:date,notes:note+' Public '+(yt?'YouTube watch-page':'Bilibili video-detail')+' metadata checked. Playback and subtitles were not tested.',
 videoId:s.videoId,focusArea,publishedAt:s.publishedAt,subtitleLanguages:[],subtitleTracks:[],subtitlesVerified:false,
 subtitleVerificationScope:'Subtitle availability not checked',metadataVerifiedVia:s.source,metadataVerificationStatus:'Verified',
 lastVerifiedAt:date,lastVerificationAttemptAt:date,metadataVerificationError:'',publishedAtVerified:true,
 seriesId,seriesTitle,seriesOrder:seriesId?(order||Number(s.publishedAt.replaceAll('-',''))):''};
 assert(!/[\u4e00-\u9fff]/.test(row.title+row.speaker+row.channel));additions.push(row);keys.add(s.videoId);
}
const rows=[...old,...additions],csv=file('data/scholar_tube_resources.csv');
if(additions.length){
 const prefix=await fs.readFile(csv,'utf8'),cols=prefix.replace(/^\uFEFF/,'').split(/\r?\n/)[0].split(',');
 const esc=v=>{const t=Array.isArray(v)?v.join('; '):String(v??'');return /[",\r\n]/.test(t)?'"'+t.replaceAll('"','""')+'"':t;};
 await write('data/scholar_tube_resources.json',rows);
 await fs.appendFile(csv,(prefix.endsWith('\n')?'':'\n')+additions.map(r=>cols.map(k=>esc(r[k])).join(',')).join('\n')+'\n');
}
const batch=rows.filter(r=>r.collectedOn===date&&sources.some(s=>s.videoId===r.videoId));
assert.equal(batch.length,picks.length);
assert.deepEqual(rows.filter(r=>r.seriesId==='stanford-cs329z-autumn-2026').map(r=>r.seriesOrder),Array.from({length:16},(_,i)=>i+1));
const count=k=>batch.reduce((m,r)=>(m[r[k]]=(m[r[k]]||0)+1,m),{});
const summary={updatedOn:date,uploadWindow:['2026-12-17',date],baseCount:rows.length-batch.length,addedCount:batch.length,newTotal:rows.length,removedCount:0,
 addedIds:batch.map(r=>r.id),addedPlatforms:count('platform'),addedSections:count('section'),addedFocusAreas:count('focusArea'),
 backfills:batch.filter(r=>r.publishedAt<'2026-12-17').map(r=>({id:r.id,publishedAt:r.publishedAt,title:r.title})),
 verification:'Primary YouTube watch-page and Bilibili detail metadata checked. Playback and subtitles not tested. Andrea Tagliasacchi seminar excluded: watch metadata unavailable.',
 seriesPolicy:'Existing course series preserved. Re-TikaRa computer-vision lesson 1 has an explicit series ID and lesson order; not a complete-course claim.'};
await write('data/weekly_update_'+date+'.json',summary);console.log(JSON.stringify(summary,null,2));
