import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const date='2026-12-16',root=new URL('../',import.meta.url);
const file=n=>new URL(n,root);
const read=async n=>JSON.parse(await fs.readFile(file(n),'utf8'));
const write=(n,v)=>fs.writeFile(file(n),JSON.stringify(v,null,2)+'\n');
const picks=[
  [
    "gx4J9WvG1cY",
    "Stanford CME295 course staff",
    "Course",
    "Agent",
    9,
    "Graduate lecture on current topics in transformers and language models."
  ],
  [
    "4nqAwz7TXtE",
    "Kian Katanforoosh",
    "Course",
    "Agent",
    8,
    "Stanford CS230 lecture on prompting, retrieval and agent engineering."
  ],
  [
    "TyXdoxxVgYU",
    "Robert Riachi",
    "Course",
    "Vision",
    0,
    "Stanford CS153 lecture on engineering frontier image-generation models."
  ],
  [
    "d9EXwn1Eshs",
    "Taylor Luttrell-Williams",
    "Course",
    "Agent",
    0,
    "Sonar hands-on workshop on using an agent to check code behavior in continuous integration."
  ],
  [
    "5jxA7FRxFso",
    "Arundeep Nagaraj; Dan Kiuna",
    "Course",
    "Agent",
    0,
    "AWS workshop on building a Kiro Crew application and task-board interface."
  ],
  [
    "bQp756z71R0",
    "Alex Lebedev",
    "Talk",
    "Agent",
    0,
    "PostHog engineering case study connecting product signals to agent-driven fixes and features. Scale claims are presenter claims."
  ],
  [
    "G5HSZdJKzCQ",
    "Charlie Meyer; Giovanni D'Antonio",
    "Course",
    "Agent",
    0,
    "Cognition walkthrough of Devin workflows in Slack and code review."
  ],
  [
    "TqWEJhxcWzk",
    "Elise Gonzales; Bradford Chang",
    "Course",
    "Agent",
    0,
    "Databricks workshop on agentic code review and tested fixes."
  ],
  [
    "RCHv_id4yJU",
    "Alex Shaw",
    "Interview",
    "Agent",
    0,
    "Technical interview about Harbor and Terminal-Bench agent evaluation workflows."
  ],
  [
    "Ra9R_egIXLQ",
    "Fred Parietti",
    "Interview",
    "Robotics",
    0,
    "Multiply Labs founder discussion of robotic automation for individualized cell-therapy manufacturing."
  ],
  [
    "65RiSOu0ZX0",
    "LangChain team",
    "Talk",
    "Agent",
    0,
    "Short technical introduction to raven-1 for scoring agent trajectories. Performance claims are not independently reproduced."
  ],
  [
    "iMHmJ11AUNA",
    "LangChain education team",
    "Course",
    "Agent",
    0,
    "Tutorial on building a coding agent with managed infrastructure."
  ],
  [
    "ft1asCiFVGM",
    "Divya Santhanam",
    "Course",
    "Agent",
    0,
    "Q&A on agent evaluation and reliability of LLM judges."
  ],
  [
    "jqRJYfaDUGs",
    "Ishaan Lal",
    "Course",
    "Agent",
    0,
    "Tutorial on building a QA testing agent with browser tools."
  ],
  [
    "mcpBgUjZcsY",
    "Andreea Bobu",
    "Talk",
    "Robotics",
    0,
    "MIT research seminar on human-aligned robot learning. Organizer: https://montrealrobotics.ca/robotlearningseries/"
  ],
  [
    "BV1R7m9zjEQc",
    "Conglai",
    "Talk",
    "Robotics",
    0,
    "Third-party technical commentary on pi1, action-native pretraining, world models and embodied reasoning. Claims have not been independently reproduced. Upload date normalized to UTC; Bilibili displays December 17 in China.",
    "Pi1 Explained: Action-Native Pretraining and Embodied Reasoning",
    "Conglai"
  ],
  [
    "BV1VVmSzeEyW",
    "Xiaozhi Robotics",
    "Talk",
    "Robotics",
    0,
    "Third-party paper explanation of pi1 long-horizon reasoning, video training and continuous control. Evaluation figures are attributed to the paper, not independently reproduced. Upload date normalized to UTC; Bilibili displays December 17 in China.",
    "Pi1 for Long-Horizon Robot Tasks: Pretraining, Planning and Control",
    "Xiaozhi Robotics"
  ]
];
const manifest='data/weekly_sources_'+date+'.json';
if(process.argv.includes('--capture')){
 const sources=[];
 for(const [videoId,...choice] of picks){
  const s=await read('outputs/research-'+date+'/'+videoId+'.json');
  if(videoId.startsWith('BV')){
   const response=await fetch('https://api.bilibili.com/x/web-interface/view?bvid='+videoId);
   const detail=(await response.json()).data;
   assert(detail?.bvid===videoId && detail.pubdate);
   s.uploadTimestamp=detail.pubdate;
   s.platformPublishedAt=s.publishedAt;
   s.publishedAt=new Date(detail.pubdate*1000).toISOString().slice(0,10);
   s.dateNormalization='UTC date; platform date is Asia/Shanghai';
  }
  assert(s.title && (videoId.startsWith('BV') || s.playability==='OK'));
  sources.push({videoId,...s,choice,source:videoId.startsWith('BV')?'https://api.bilibili.com/x/web-interface/view?bvid='+videoId:'https://www.youtube.com/watch?v='+videoId,checkedOn:date});
 }
 await write(manifest,sources);
}
const sources=await read(manifest),old=await read('data/scholar_tube_resources.json');
const keys=new Set(old.map(r=>r.videoId)),urls=new Set(old.map(r=>r.url.replace(/\/$/,'')));
let nextId=Math.max(...old.map(r=>+r.id.slice(3)));const additions=[];
for(const s of sources){
 assert(s.publishedAt>='2026-12-07'&&s.publishedAt<=date);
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
 if(s.videoId==='4nqAwz7TXtE'){seriesId='stanford-cs230-autumn-2026';seriesTitle='Stanford CS230: Deep Learning (Autumn 2026)';}
 const format=section==='Course'?'Technical Lecture':section==='Interview'?'Technical Interview':'Technical Talk';
 const row={id:'ST-'+ ++nextId,section,domain:({'Agent':'AI Agents / Engineering','World Model':'World Models / Predictive Intelligence','Vision':'Computer Vision','Robotics':'Robotics / Embodied AI'})[focusArea],
 keywords:focusArea+'; '+speaker,language:yt?'English':'Chinese',title:title||s.title,speaker,channel:channel||s.channel,format,
 durationMinutes:Math.max(1,Math.round(s.durationSeconds/60)),url,platform:yt?'YouTube':'Bilibili',viewCount:s.views,
 sourceTier:!yt?'C | Community Selection':'A | Official / Original Creator / Organizer',
 recommendation:['mcpBgUjZcsY','RCHv_id4yJU','TyXdoxxVgYU'].includes(s.videoId)?'Core':'Recommended',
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
const summary={updatedOn:date,uploadWindow:['2026-12-07',date],baseCount:rows.length-batch.length,addedCount:batch.length,newTotal:rows.length,removedCount:0,
 addedIds:batch.map(r=>r.id),addedPlatforms:count('platform'),addedSections:count('section'),addedFocusAreas:count('focusArea'),
 backfills:batch.filter(r=>r.publishedAt<'2026-12-07').map(r=>({id:r.id,publishedAt:r.publishedAt,title:r.title})),
 datePolicy:'Upload dates normalized to UTC for the two Bilibili additions (platform displays December 17 in China). Collection date follows America/Los_Angeles December 16.',verification:'Primary YouTube watch-page and Bilibili detail metadata checked. Playback and subtitles not tested. Andrea Tagliasacchi seminar excluded: watch metadata unavailable.',
 seriesPolicy:'CME295 lecture 9 extends its existing 2026 series; CS230 lecture 8 has a distinct course series. Existing CS329Z series 1–16 is unchanged.'};
await write('data/weekly_update_'+date+'.json',summary);console.log(JSON.stringify(summary,null,2));
