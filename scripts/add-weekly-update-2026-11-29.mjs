import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const date='2026-11-29',root=new URL('../',import.meta.url);
const file=n=>new URL(n,root);
const read=async n=>JSON.parse(await fs.readFile(file(n),'utf8'));
const write=(n,v)=>fs.writeFile(file(n),JSON.stringify(v,null,2)+'\n');
const picks=[
 ['qh5tP6PBZ6U','Michael Ryan','Course','Agent',7,'Agent memory, MemGPT and memory types.'],
 ['TlX_ft_PQIM','Michael Ryan','Course','Agent',8,'Design tradeoffs in multi-agent systems.'],
 ['e_m99aR7_3Q','Michael Ryan','Course','Agent',9,'Optimizing agent prompts and weights with GEPA and GRPO.'],
 ['HbgZFwWj4vY','John Yang','Course','Agent',10,'Sources of training data for agents.'],
 ['y2cwbmOy12U','John Yang','Course','Agent',11,'Data selection and quality for agent training.'],
 ['_iVIugwpiUI','John Yang','Course','Agent',12,'Benchmark design for agent evaluation.'],
 ['J61-q-mk9y0','John Yang','Course','Agent',13,'Design and reliability of LLM-based graders.'],
 ['uoSynlTDyMs','Stanford CME295 course staff','Course','Agent',7,'Graduate lecture on LLM evaluation.'],
 ['aDHf1r6ZZRA','Andrew Ng; Diyi Yang','Interview','Agent',0,'Stanford fireside chat on building AI agents.'],
 ['6_ZwAPNCbs8','Homanga Bharadhwaj','Talk','Robotics',0,'Mila seminar on multimodal sensing, predicting human behavior and dexterous robot manipulation.'],
 ['wrfbI5eyLAI','Lance Martin','Talk','Agent',0,'Anthropic presentation on coordinating agents for Lean formalization. The theorem, scale and timing claims are presenter claims, not independently reproduced.'],
 ['TvsF67C2F54','Jarred Sumner','Talk','Agent',0,'Anthropic engineering presentation on agent-assisted development and review of a Bun compiler. Scale and performance are presenter claims.'],
 ['438fSpJ-FjE','Frank Coyle','Talk','Agent',0,'Using ontology constraints before and after agent tool execution.'],
 ['DQwcuXgAIA0','Brian Kennedy','Talk','Agent',0,'ZoomInfo case study on failure modes of LLM judges auditing production agent actions.'],
 ['AekKS44xBhI','Jess Weng','Course','Agent',0,'Short LangChain tutorial on subagents, context isolation and returning results.'],
 ['8cGfJOU3AlQ','Andreas Blattmann; Dustin Podell','Interview','Vision',0,'Black Forest Labs discussion of visual intelligence, unseen views and learning from video.'],
 ['qjPcaZf_plo','Jeff Barg','Interview','Agent',0,'Clay engineering interview on designing GTM agents and agent-facing workflows.'],
 ['FE8To1gW1Jw','Yohei Nakajima','Interview','Agent',0,'Exploratory Qwenputer and BabyAGI Inside discussion. Demonstration claims are not independently reproduced.'],
 ['BV11B1TzbE7J','CSIG workshop speakers','Talk','World Model',0,'Community mirror of the CSIG visual world models special-issue workshop. Individual speakers were not identified in accessible metadata.','Visual World Models Special-Issue Workshop (CSIG)','AI Lecture Hub'],
 ['BV1Em1jz5Eq1','Feng (Smart Manufacturing Frontline)','Course','Vision',4,'Creator tutorial on RGB-depth coordinate transforms, backprojection and hand-eye calibration. Only lesson 4 is collected.','3D Vision Quick Start 4: Coordinate Frames in a 3D Camera','Smart Manufacturing Frontline'],
 ['BV1rQ1uztE35','EspressoOcean','Course','Vision',104,'Creator lesson based on Szeliski: camera pose recovery, triangulation and reprojection. Only lesson 104 is collected; not the complete course.','Computer Vision 104: Camera Pose Recovery and Triangulation','EspressoOcean'],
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
 assert(s.publishedAt>='2026-11-15'&&s.publishedAt<=date);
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
 const format=section==='Course'?'Technical Lecture':section==='Interview'?'Technical Interview':'Technical Talk';
 const row={id:'ST-'+ ++nextId,section,domain:({'Agent':'AI Agents / Engineering','World Model':'World Models / Predictive Intelligence','Vision':'Computer Vision','Robotics':'Robotics / Embodied AI'})[focusArea],
 keywords:focusArea+'; '+speaker,language:yt?'English':'Chinese',title:title||s.title,speaker,channel:channel||s.channel,format,
 durationMinutes:Math.max(1,Math.round(s.durationSeconds/60)),url,platform:yt?'YouTube':'Bilibili',viewCount:s.views,
 sourceTier:s.videoId==='BV11B1TzbE7J'?'C | Community Selection':'A | Official / Original Creator / Organizer',
 recommendation:['aDHf1r6ZZRA','6_ZwAPNCbs8','8cGfJOU3AlQ'].includes(s.videoId)?'Core':'Recommended',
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
assert.deepEqual(rows.filter(r=>r.seriesId==='stanford-cs329z-autumn-2026').map(r=>r.seriesOrder),Array.from({length:13},(_,i)=>i+1));
const count=k=>batch.reduce((m,r)=>(m[r[k]]=(m[r[k]]||0)+1,m),{});
const summary={updatedOn:date,uploadWindow:['2026-11-23',date],baseCount:rows.length-batch.length,addedCount:batch.length,newTotal:rows.length,removedCount:0,
 addedIds:batch.map(r=>r.id),addedPlatforms:count('platform'),addedSections:count('section'),addedFocusAreas:count('focusArea'),
 backfills:batch.filter(r=>r.publishedAt<'2026-11-23').map(r=>({id:r.id,publishedAt:r.publishedAt,title:r.title})),
 verification:'Primary YouTube watch-page and Bilibili detail metadata checked. Playback and subtitles not tested. Andrea Tagliasacchi seminar excluded: watch metadata unavailable.',
 seriesPolicy:'CS329Z lectures 7–13 extend existing series 1–6; fireside chat remains an interview. CME295 lecture 7 extends its existing 2026 series. Partial Bilibili course series explicitly labeled.'};
await write('data/weekly_update_'+date+'.json',summary);console.log(JSON.stringify(summary,null,2));
