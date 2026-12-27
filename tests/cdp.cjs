const {spawn}=require('node:child_process');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const chromium=process.env.GEOMENTOR_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe';
async function browser(options={}){
  const profile=await fs.mkdtemp(path.resolve(options.profileRoot||os.tmpdir(),'geomentor-chromium-'));
  const child=spawn(chromium,[
    '--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
    '--disable-component-update','--disable-extensions','--disable-sync','--disable-breakpad',
    '--disable-crash-reporter','--remote-debugging-port=0',
    '--user-data-dir='+profile,'--window-size=1440,960','about:blank'
  ],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let diagnostic='',socket;
  child.on('error',e=>{diagnostic+=e.message;});
  child.stderr.on('data',d=>{diagnostic+=d.toString();});
  async function close(){
    socket?.close();child.kill();
    await sleep(150);
    for(let i=0;i<3;i++)try{
      await fs.rm(profile,{recursive:true,force:true});break;
    }catch{await sleep(170);}
  }
  try {
    let port;
    for(let i=0;i<100;i++){
      try{port=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];break;}
      catch{if(child.exitCode!==null)break;await sleep(130);}
    }
    if(!port)throw Error('Chrome did not start: '+diagnostic);
    let page;
    for(let i=0;i<30;i++){
      page=(await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
      if(page)break;
      await sleep(150);
    }
    if(!page)throw Error('Chrome returned no page target');
    socket=new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{
      socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});
    });
    const events=[],calls=new Map();let serial=0;
    socket.addEventListener('message',event=>{
      const r=JSON.parse(event.data);
      if(r.id){
        const c=calls.get(r.id);if(!c)return;
        calls.delete(r.id);clearTimeout(c.timer);
        if(r.error)c.reject(Error(JSON.stringify(r.error)));else c.resolve(r.result);
      }else events.push(r);
    });
    function send(method,params={}){
      return new Promise((resolve,reject)=>{
        const id=++serial;
        const timer=setTimeout(()=>{calls.delete(id);reject(Error('CDP timeout: '+method));},20000);
        calls.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));
      });
    }
    async function evaluate(expression){
      const reply=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});
      if(reply.exceptionDetails)throw Error(reply.exceptionDetails.exception?.description||reply.exceptionDetails.text);
      return reply.result.value;
    }
    const js=(fn,...args)=>evaluate('('+fn.toString()+')(...'+JSON.stringify(args)+')');
    const waitFor=async (selector)=>{
      for(let i=0;i<90;i++){if(await js(s=>!!document.querySelector(s),selector))return;await sleep(70);}
      throw Error('Missing selector: '+selector);
    };
    async function nav(file,hash=''){
      await send('Page.navigate',{url:pathToFileURL(path.resolve(file)).href+hash});
      for(let i=0;i<70;i++){if(await js(()=>document.readyState==='complete'&&!!document.querySelector('h1')))return;await sleep(90);}
      throw Error('Page did not render: '+file);
    }
    async function metrics(width,height,mobile=false){
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile,screenWidth:width,screenHeight:height});
      await sleep(80);
    }
    async function point(selector){
      return js(s=>{
        const el=document.querySelector(s);if(!el)throw Error('No match: '+s);
        const initial=el.getBoundingClientRect();
        if(initial.top<0||initial.bottom>innerHeight||initial.left<0||initial.right>innerWidth) el.scrollIntoView({block:'center',inline:'nearest'});
        const r=el.getBoundingClientRect();
        return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height};
      },selector);
    }
    async function move(x,y){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});}
    async function mouseClick(x,y){
      await send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1});
      await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await sleep(90);
    }
    async function click(selector){const {x,y}=await point(selector);await move(x,y);await mouseClick(x,y);}
    async function capture(file,more={}){
      const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,...more});
      if(file)await fs.writeFile(file,Buffer.from(data,'base64'));
      return Buffer.from(data,'base64');
    }
    await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
    return {send,js,evaluate,nav,click,mouseClick,point,move,capture,metrics,waitFor,events,close,
      version:()=>send('Browser.getVersion')};
  }catch(e){await close();throw e;}
}
module.exports={browser,sleep};
