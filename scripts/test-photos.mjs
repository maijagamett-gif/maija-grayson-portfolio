import { spawn } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dimensions = {
  1:[800,1200],2:[1200,800],3:[1200,1200],4:[960,1200],5:[1200,400],6:[400,1200],7:[800,1200],
  8:[1200,960],9:[900,1200],10:[1200,675],11:[675,1200],12:[800,1200],13:[1200,800],14:[960,1200],
  15:[1200,1200],16:[800,1200],17:[1200,800],18:[900,1200],19:[800,1200],20:[1200,960]
};
const ratios = ['2x3','3x2','1x1','4x5','3x1','1x3','2x3','5x4','3x4','16x9','9x16','2x3','3x2','4x5','1x1','2x3','3x2','3x4','2x3','5x4'];
const photos = Object.keys(dimensions).map(Number).map((n) => {
  const [width,height] = dimensions[n];
  return {
    src:pathToFileURL(resolve(root,`tests/fixtures/photos/t${String(n).padStart(2,'0')}-${ratios[n-1]}.jpg`)).href,
    width:n===7?height:width,
    height:n===7?width:height,
    alt:`Test photo ${n}`
  };
});
const content = {
  sections:[
    {id:'adlab',title:'BYU Adlab',route:'/adlab',color:'#CE5A43'},
    {id:'videography',title:'Videography',route:'/videography',color:'#F09367'},
    {id:'photography',title:'Photography',route:'/photography',color:'#D9B552'},
    {id:'passion-project',title:'Passion Project',route:'/passion-project',color:'#F0A599'},
    {id:'about',title:'About Me',route:'/about',color:'#889063'},
    {id:'logbook',title:'Log Book',route:'/logbook',color:'#6A1F3A'}
  ],
  labels:{photographyProjects:'Projects',photoLede:'photos. Tap any photo to view it large.',photoOpen:'Open photo',btsVideo:'Behind the scenes video',aboutHint:'Tap a phrase to see its photo.'},
  photoSessions:[{id:'test-project',title:'Photo layout test',photos}],
  entries:[{id:'test-entry',date:'2026-12-12',project:'BTS layout test',role:'Test',text:'Local layout fixture.',bts:[...photos.slice(0,7).map((photo)=>({type:'image',...photo})),{type:'video',src:'/tests/fixtures/ratio-video.webm',width:800,height:1200}]}],
  aboutText:'A local photo layout test.',
  aboutPhrases:{test:{src:photos[3].src,width:960,height:1200,alt:'About panel test'}},
  adlab:[],videos:[]
};

const styleUrl=pathToFileURL(resolve(root,'styles.css')).href;
const sectionsUrl=pathToFileURL(resolve(root,'sections.js')).href;
const testPage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Photo layout test</title><link rel="stylesheet" href="${styleUrl}"></head><body><header class="hdr"><div class="wordmark">MAIJA GRAYSON</div><div class="subline">Content Creator, Videographer, Photographer</div></header><nav class="nav" id="nav" aria-label="Portfolio sections"></nav><div class="strip"></div><main class="page" id="page" data-section="photography"></main><div class="lb" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer"><button class="ctl close" id="lightbox-close" type="button">Close</button><button class="ctl prev" id="lightbox-prev" type="button" aria-label="Previous photo">Prev</button><button class="ctl next" id="lightbox-next" type="button" aria-label="Next photo">Next</button><div class="frame" id="lightbox-frame"></div><div class="ctl count nn" id="lightbox-count" aria-live="polite"></div></div><pre id="result"></pre><script>window.fetch=async()=>({ok:true,json:async()=>window.__photoFixContent});window.__photoFixContent=${JSON.stringify(content)};document.querySelector('#page').dataset.section=new URLSearchParams(location.search).get('section')||'photography';</script><script src="${sectionsUrl}"></script><script>
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const loaded=img=>new Promise(resolve=>{if(img.complete){resolve();return}img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true});setTimeout(resolve,8000)});
async function run(){
 const section=document.querySelector('#page').dataset.section;
 const deadline=Date.now()+10000;
 while(Date.now()<deadline){const count=section==='photography'?document.querySelectorAll('.tile .media').length:section==='logbook'?document.querySelectorAll('.bts .media').length:document.querySelectorAll('.about .media').length;if(count)break;await wait(50)}
 const images=[...document.querySelectorAll('main img.media')];const originalLoading=new Map(images.map(img=>[img,img.getAttribute('loading')]));images.forEach(img=>img.loading='eager');await Promise.all(images.map(loaded));await wait(2100);
 const geometry=images.map(img=>{const rect=img.getBoundingClientRect();return {natural:[img.naturalWidth,img.naturalHeight],rendered:[rect.width,rect.height],x:Math.round(rect.x/20)*20,width:rect.width,ratioError:img.naturalWidth&&img.naturalHeight?Math.abs(rect.width/rect.height-img.naturalWidth/img.naturalHeight)/(img.naturalWidth/img.naturalHeight)*100:null,attributes:[Number(img.getAttribute('width')),Number(img.getAttribute('height'))],loading:originalLoading.get(img),decoding:img.getAttribute('decoding'),media:img.classList.contains('media')}});
 const grid=document.querySelector('.masonry'),stage=document.querySelector('.stage'),split=document.querySelector('.split');
 let result={section,images:geometry,columns:[...new Set(geometry.map(item=>item.x))].length,horizontalOverflow:document.documentElement.scrollWidth>innerWidth,layout:{innerWidth,documentWidth:document.documentElement.scrollWidth,pageWidth:document.querySelector('main').getBoundingClientRect().width,splitWidth:split?.getBoundingClientRect().width,stageWidth:stage?.getBoundingClientRect().width,gridWidth:grid?.getBoundingClientRect().width,columnWidth:grid?getComputedStyle(grid).columnWidth:null}};
 if(section==='photography'){
  const first=document.querySelector('.tile');first.click();await wait(80);
  const lightbox=document.querySelector('#lightbox img'),lightboxFrame=document.querySelector('#lightbox-frame');const lightboxReady=Boolean(lightbox),lightboxFit=lightbox?getComputedStyle(lightbox).objectFit:null;
  const photoFrameCheck=image=>{if(!image)return null;const imageRect=image.getBoundingClientRect(),frameRect=lightboxFrame.getBoundingClientRect(),ratioError=Math.abs(imageRect.width/imageRect.height-image.naturalWidth/image.naturalHeight)/(image.naturalWidth/image.naturalHeight)*100;return {fits:imageRect.left>=frameRect.left-1&&imageRect.top>=frameRect.top-1&&imageRect.right<=frameRect.right+1&&imageRect.bottom<=frameRect.bottom+1&&ratioError<1,image:[imageRect.x,imageRect.y,imageRect.width,imageRect.height],frame:[frameRect.x,frameRect.y,frameRect.width,frameRect.height],ratioError}};
  const firstFit=photoFrameCheck(lightbox);
  const firstSource=lightbox?.src;document.querySelector('#lightbox-next').click();await wait(50);const nextSource=document.querySelector('#lightbox img')?.src;
  const nextFit=photoFrameCheck(document.querySelector('#lightbox img'));
  document.querySelector('#lightbox-prev').click();await wait(50);const previousSource=document.querySelector('#lightbox img')?.src;
  result.lightbox={opened:document.querySelector('#lightbox').classList.contains('open'),imageFound:lightboxReady,nextWorks:nextSource!==firstSource,previousWorks:previousSource===firstSource,fit:lightboxFit,firstFit,nextFit};
  document.querySelector('#lightbox-close').click();await wait(600);
 }
 if(section==='logbook'){
  const video=document.querySelector('.bts video.media');
  result.video=video?{class:video.classList.contains('media'),storedRatio:[video.getAttribute('width'),video.getAttribute('height')],inlineHeight:video.style.height,fit:getComputedStyle(video).objectFit}:null;
  result.btsColumns=[...new Set(geometry.map(item=>item.x))].length;
 }
 if(section==='about'){
  const img=document.querySelector('.about .media'),frame=document.querySelector('#about-photo').getBoundingClientRect();result.about={frame:[frame.width,frame.height],fit:img?getComputedStyle(img).objectFit:null};
 }
 document.querySelector('#result').textContent=JSON.stringify(result);
}
run().catch(error=>document.querySelector('#result').textContent=JSON.stringify({error:String(error)}));
</script></body></html>`;

const harnessPath=`/private/tmp/maija-photo-test-harness-${process.pid}.html`;
await writeFile(harnessPath,testPage);
const expected=[{width:1440,photos:5,bts:3},{width:1190,photos:4,bts:3},{width:390,photos:2,bts:2}];
const failures=[];
let browserProcess,socket,profile;
let commandId=0;
const pending=new Map();
function cdp(method,params={}){
  const id=++commandId;
  return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(new Error(`Chrome command timed out: ${method}`))},15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}))});
}
async function launchChrome(){
  if(!await readFile(chrome).then(()=>true).catch(()=>false))throw new Error(`Chrome not found. Set CHROME_PATH to the Chrome executable. Tried: ${chrome}`);
  profile=`/private/tmp/maija-photo-cdp-${process.pid}`;
  browserProcess=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--disable-dev-shm-usage','--allow-file-access-from-files','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
  let port;
  for(let i=0;i<100;i++){
    try{port=Number((await readFile(`${profile}/DevToolsActivePort`,'utf8')).split('\n')[0]);if(port)break}catch{}
    if(browserProcess.exitCode!==null)throw new Error('Chrome exited before remote debugging was ready.');
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  if(!port)throw new Error('Chrome remote debugging did not start.');
  const targets=await fetch(`http://127.0.0.1:${port}/json/list`).then(response=>response.json());
  const page=targets.find(target=>target.type==='page');
  if(!page)throw new Error('Chrome did not create a test page.');
  socket=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true})});
  socket.addEventListener('message',event=>{let message;try{message=JSON.parse(String(event.data))}catch{return}if(message.id&&pending.has(message.id)){const call=pending.get(message.id);pending.delete(message.id);clearTimeout(call.timer);if(message.error)call.reject(new Error(message.error.message));else call.resolve(message.result)}});
  await cdp('Page.enable');await cdp('Runtime.enable');
}
async function evaluate(expression){const result=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.text||'Page evaluation failed.');return result.result.value}
async function testBtsVideo(){return evaluate(`(async()=>{try{const video=document.querySelector('.bts video.media');const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;const context=canvas.getContext('2d');context.fillStyle='#6A1F3A';context.fillRect(0,0,320,180);const recorder=new MediaRecorder(canvas.captureStream(5),{mimeType:'video/webm;codecs=vp8'});const chunks=[];const done=new Promise(resolve=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/webm'}))});recorder.start();await new Promise(resolve=>setTimeout(resolve,350));recorder.stop();const blob=await done;const url=URL.createObjectURL(blob);video.src=url;await new Promise(resolve=>{if(video.readyState>=1){resolve();return}video.onloadedmetadata=resolve;setTimeout(resolve,6000)});const rect=video.getBoundingClientRect(),natural=[video.videoWidth,video.videoHeight];return {loaded:natural[0]>0,natural,rendered:[rect.width,rect.height],ratioError:natural[0]&&natural[1]?Math.abs(rect.width/rect.height-natural[0]/natural[1])/(natural[0]/natural[1])*100:null,stored:[Number(video.getAttribute('width')),Number(video.getAttribute('height'))],inlineHeight:video.style.height,fit:getComputedStyle(video).objectFit,media:video.classList.contains('media')}}catch(error){return {error:String(error)}}})()`)}
async function openSection(width,section){
  await cdp('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false});
  await cdp('Page.navigate',{url:`${pathToFileURL(harnessPath).href}?section=${section}`});
  const deadline=Date.now()+25000;
  while(Date.now()<deadline){const raw=await evaluate("document.querySelector('#result')?.textContent||''");if(raw){try{return JSON.parse(raw)}catch{}}await new Promise(resolve=>setTimeout(resolve,100))}
  throw new Error(`${section} at ${width}px did not finish rendering.`);
}
try{
  await launchChrome();
  for(let i=0;i<expected.length;i++){
    const target=expected[i];
    for(const section of ['photography','logbook']){
      let result;try{result=await openSection(target.width,section)}catch(error){failures.push(`${section} ${target.width}px: ${error.message}`);continue}
      if(result.error){failures.push(`${section} ${target.width}px: ${result.error}`);continue}
      const expectedColumns=section==='photography'?target.photos:target.bts;
      if(result.columns!==expectedColumns)failures.push(`${section} ${target.width}px: expected ${expectedColumns} columns, got ${result.columns}`);
      if(result.horizontalOverflow)failures.push(`${section} ${target.width}px: horizontal page overflow`);
      for(let j=0;j<result.images.length;j++){
        const item=result.images[j];
        if(!item.natural[0]||!item.natural[1])failures.push(`${section} ${target.width}px: image ${j+1} did not load`);
        if(item.ratioError===null||item.ratioError>1)failures.push(`${section} ${target.width}px: image ${j+1} aspect ratio error ${item.ratioError}%`);
        if(!item.media||item.loading!=='lazy'||item.decoding!=='async')failures.push(`${section} ${target.width}px: image ${j+1} is missing shared media attributes`);
      }
      if(section==='photography'){
        if(result.images.length!==20)failures.push(`${target.width}px: expected 20 photos, got ${result.images.length}`);
        const widthRange=result.images.length?{min:Math.min(...result.images.map(x=>x.width)),max:Math.max(...result.images.map(x=>x.width))}:null;
        result.widthRange=widthRange;
        if(target.width===1440&&result.images.some(x=>x.width<190||x.width>230))failures.push(`1440px: photo widths are outside 190–230px`);
        const wrongStored=result.images[6];if(wrongStored&&wrongStored.ratioError>1)failures.push(`${target.width}px: deliberately incorrect stored dimensions stretched photo 07`);
        if(target.width===1440&&(!result.lightbox?.opened||!result.lightbox?.nextWorks||!result.lightbox?.previousWorks||result.lightbox.fit!=='contain'||!result.lightbox.firstFit?.fits||!result.lightbox.nextFit?.fits))failures.push(`1440px: lightbox display, crop, or navigation check failed (${JSON.stringify(result.lightbox)})`);
      }else{
        const video=result.video;
        if(result.images.length!==7)failures.push(`${target.width}px: expected 7 BTS photos, got ${result.images.length}`);
        if(!video?.class||video.inlineHeight)failures.push(`${target.width}px: BTS video is missing the shared non-fixed-height rule`);
        if(target.width===1440){try{const videoCheck=await testBtsVideo();console.log(`Log Book video 1440px: ${JSON.stringify(videoCheck)}`);if(!videoCheck.loaded||videoCheck.ratioError>1||videoCheck.inlineHeight||videoCheck.fit!=='contain')failures.push(`1440px: uploaded BTS video shape check failed (${JSON.stringify(videoCheck)})`)}catch(error){failures.push(`1440px: BTS video test failed (${error.message})`)}}
      }
      console.log(`${section} ${target.width}px: ${result.images.length} images, ${result.columns} columns, widths ${JSON.stringify(result.widthRange||null)}, grid ${JSON.stringify(result.layout)}`);
      if(section==='photography'){
        try{const screenshot=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(`/private/tmp/maija-photo-layout-${target.width}.png`,Buffer.from(screenshot.data,'base64'))}catch{failures.push(`${target.width}px screenshot could not be captured`)}
      }
    }
    if(i===0){
      try{const result=await openSection(1440,'about');if(result.error)failures.push(`About 1440px: ${result.error}`);else if(result.about?.fit!=='contain'||Math.abs(result.about.frame[0]/result.about.frame[1]-4/5)>.01)failures.push('About 1440px: photo frame is not 4:5 with contain fit');else console.log('about 1440px: image fits the 4:5 panel without cropping')}catch(error){failures.push(`About 1440px: ${error.message}`)}
    }
  }
}finally{
  socket?.close();
  if(browserProcess&&browserProcess.exitCode===null)await new Promise(resolve=>{const timer=setTimeout(resolve,3000);browserProcess.once('exit',()=>{clearTimeout(timer);resolve()});browserProcess.kill()});
  try{await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100})}catch{}
  await rm(harnessPath,{force:true});
}

if(failures.length){console.error('\nPhoto layout checks failed:');for(const failure of failures)console.error(`- ${failure}`);process.exitCode=1}else console.log('\nAll photo layout checks passed.');
