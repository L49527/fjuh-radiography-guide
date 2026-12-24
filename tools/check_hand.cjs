const {open,root}=require('./site_browser.cjs');
const assert=require('node:assert/strict');
const base=require('url').pathToFileURL(root+'/site_guided/index.html').href;
(async()=>{
 require('node:fs').mkdirSync(root+'/output/hand',{recursive:true});
 const b=await open();
 try {
 for(const id of ['hand_pa','hand_oblique','wrist_pa']){
 const p=await b.newPage({viewport:{width:1100,height:750}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'#'+id);
 await p.waitForSelector('body[data-model=ready][data-ready=yes]',{timeout:6000});
 if(id!=='wrist_pa'){
 const box=await p.locator('#chapterTimeline').boundingBox();
 const chapters=await p.evaluate(id=>Object.values(window.XraySubtitles[id]),id);
 const duration=chapters.reduce((total,c)=>total+c.duration,0);
 const seek=async sec=>{
 await p.mouse.click(box.x+box.width*sec/duration,box.y+box.height/2);
 await p.waitForTimeout(180);
 const val=await p.evaluate(()=>[document.querySelector('#playerLeftLabel').textContent,document.querySelector('#subtitleText').textContent,document.querySelector('#handLabels [data-bone=distal1] circle').getAttribute('cx')]);
 console.log(id,sec,...val);
 await p.screenshot({path:root+'/output/hand/'+id+sec+'.png'});
 return val;
 };
 await p.click('#playerBigPlay');await p.waitForTimeout(600);
 let first,end,offset=0;
 for(const start of [0,1]){
 const chapter=chapters[start];
 const samples=[];
 for(const cue of chapter.cues){
   const sample=await seek(offset+(cue.start+cue.end)/2);
   assert.equal(sample[1],cue.text);
   samples.push(sample);
 }
 // A beat can hold several lines: compare one line from each.
 const beat=k=>samples.filter((_,i)=>chapter.cues[i].phase===k);
 const a=beat('bad')[0],m=beat('fix').at(-1),z=beat('pass').at(-1);
 offset+=chapter.duration;
 assert.notEqual(a[0],z[0]);assert.notEqual(a[2],z[2]);
 assert.notEqual(a[2],m[2]); assert.notEqual(m[2],z[2]);
 if(!start){first=a;end=z[2]}else assert.equal(z[2],end);
 }
 assert.deepEqual(await seek((chapters[0].cues[0].start+chapters[0].cues[0].end)/2),first);
 }
 assert.deepEqual(errors,[]);await p.close();console.log(id,'OK');
 }
 }finally{await b.close()}
})()
