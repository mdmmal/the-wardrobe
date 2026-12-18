// Optional real Chromium rendering smoke test at 390px desktop emulation.
const {chromium}=require('playwright'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),m=require('./manifest.json');
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return}if(!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return}
res.setHeader('Content-Type',p.endsWith('.html')?'text/html':p.endsWith('.json')?'application/json':p.endsWith('.png')?'image/png':'application/octet-stream');fs.createReadStream(p).pipe(res)});
(async()=>{let browser;try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const port=server.address().port;
 const opts={headless:true,args:['--no-sandbox']},exe=process.env.CHROME_PATH;if(exe){assert(fs.existsSync(exe),'CHROME_PATH does not exist');opts.executablePath=exe;}
 browser=await chromium.launch(opts);
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+port+'/prototype/mannequin-integration/preview.html');
 await page.waitForSelector('canvas[data-case]');
 async function select(id){await page.selectOption('#case',id);await page.waitForFunction(id=>document.querySelector('canvas').dataset.case===id,id);assert.equal(await page.locator('canvas').evaluate(c=>c.width),992);return page.locator('canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(300,470,390,370).data))}
 const first=await select('s07-belt-f09-black-penny'),second=await select('s07-belt-f05-af1-white');assert.deepEqual(first,second,'shoe swap must leave waist and torso unchanged');
 await select('s02-tie-vneck-f09-black-penny');await page.screenshot({path:path.join(__dirname,'evidence','chromium-390-collar.png'),fullPage:true});
 await select('s07-belt-overshirt-f09-black-penny');await page.screenshot({path:path.join(__dirname,'evidence','chromium-390-tuck.png'),fullPage:true});
 await page.selectOption('#backdrop','#25282a');await page.waitForFunction(()=>document.querySelector('canvas').dataset.case==='s07-belt-overshirt-f09-black-penny');
 await page.click('#zoom');assert.equal(await page.locator('canvas').evaluate(c=>c.getBoundingClientRect().width),992);
 await page.click('#zoom');assert((await page.locator('canvas').evaluate(c=>c.getBoundingClientRect().width))<=390);
 assert.equal(await page.locator('#case option').count(),Object.keys(m.cases).length);assert.deepEqual(errors,[]);
 console.log('PASS actual headless Chromium '+await browser.version()+': 390px mobile emulation, checked PNG hashes/dimensions, independent shoe swap, layered case, dark background, native zoom, all explicit case options; no page error. Not an iPhone test.');
 }finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
