import assert from 'node:assert/strict'
import { mkdir, readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'

const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
const temp = await mkdtemp(path.join(tmpdir(),'wedding-browser-'))
const output = 'screenshots/four-page-review'
await mkdir(output,{recursive:true})
const production = await preview({preview:{host:'127.0.0.1',port:0},logLevel:'error'})
let development
const origin = server => 'http://127.0.0.1:'+server.httpServer.address().port
const ids = ['engagement','tilak','haldi','baraat','jaimala','reception','wedding','vidaai']
async function capture(page,name) {
  await page.screenshot({path:output+'/'+name+'.jpg',type:'jpeg',quality:85})
}
async function publicRun(width,height,lang,reduce) {
  const page = await browser.newPage({viewport:{width,height},hasTouch:width<=430,reducedMotion:reduce?'reduce':'no-preference',timezoneId:'America/New_York'})
  const errors=[],requests=[]
  await page.route('https://docs.google.com/forms/**',route=>
    route.fulfill({contentType:'text/html',body:'<p>Google Forms fixture</p>'}))
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
  page.on('request',r=>requests.push(r.url()))
  await page.goto(origin(production),{waitUntil:'networkidle'})
  const petals=page.locator('main > .petals')
  const checkPetals=async()=>{
    assert.equal(await petals.count(),1)
    assert.equal(await petals.isVisible(),!reduce)
    assert.equal(await petals.evaluate(layer=>getComputedStyle(layer).pointerEvents),'none')
  }
  assert.equal(await page.locator('.petals').count(),0)
  assert.ok(!requests.some(url=>url.includes('/art/ceremonies/') || url.includes('/art/farewell-') || url.includes('google.com/maps')))
  if(lang==='hi') await page.getByRole('button',{name:'Hindi',exact:true}).click()
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.locator('.sound, audio').count(),0)
  const frame=page.locator('.fixed-frame')
  const closedFrame=await frame.boundingBox()
  const courtyard=page.locator('.courtyard-painting')
  const courtyardStart=await courtyard.boundingBox()
  const names=await page.locator('.names').boundingBox()
  assert.ok(closedFrame.x<=1&&closedFrame.x+closedFrame.width>=width-1,'entrance artwork fills the width')
  assert.ok(Math.abs(names.x+names.width/2-width/2)<2,'names align with the door seam')
  if(width===390)await capture(page,'01-royal-entrance-mobile')
  if(width===1440)await capture(page,'full-width-entrance')
  await page.locator('.open-button').focus()
  await page.keyboard.press('Enter')
  if (!reduce) {
    await page.waitForFunction(()=>{
      const doors=[...document.querySelectorAll('.door')]
      return doors.length===2&&doors.every(door=>getComputedStyle(door).transform.startsWith('matrix3d'))
    },null,{timeout:5000,polling:'raf'})
    const openingFrame=await frame.boundingBox()
    assert.deepEqual(openingFrame,closedFrame,'frame stays registered while the door leaves swing')
    assert.deepEqual(await courtyard.boundingBox(),courtyardStart,'courtyard crop stays fixed behind the doors')
    if(width===1440){
      await page.waitForTimeout(950)
      await capture(page,'full-width-opening')
    }
    assert.equal(await page.locator('.fixed-frame').evaluate(e=>getComputedStyle(e).transform),'none')
  }
  await page.locator('[data-scene=courtyard]').waitFor()
  assert.equal(await frame.count(),0)
  if (!reduce) {
    assert.equal(await courtyard.count(),1)
    const painting=await courtyard.boundingBox(), pane=await page.locator('.palace').boundingBox()
    assert.ok(painting.x>=pane.x-1 && painting.x+painting.width<=pane.x+pane.width+1 && painting.y>=-1 && painting.y+painting.height<=height+1)
    if(width===1440){
      assert.deepEqual(painting,courtyardStart,'desktop handoff keeps the same painting bounds')
      assert.equal(await courtyard.evaluate(e=>getComputedStyle(e).objectFit),'cover')
      assert.ok(painting.width>=width-1&&painting.height>=height-1)
    }
  }
  await page.locator('main[data-page=invitation]').waitFor()
  await checkPetals()
  assert.ok(await page.locator('#invitation').isVisible())
  assert.equal(await page.locator('#celebrations').count(),0)
  const prayer=page.locator('#vandana')
  await prayer.locator('.shrine-image').evaluate(img=>img.decode())
  assert.equal(await prayer.locator('.invocation').textContent(),'॥ श्री गणेशाय नमः ॥')
  assert.equal(await prayer.locator('.shloka').getAttribute('lang'),'sa-Deva')
  assert.deepEqual(await prayer.locator('.shloka span').allTextContents(),[
    'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।','निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥',
  ])
  assert.equal(await prayer.locator('.prayer-translation, .prayer-blessing').count(),0)
  assert.equal(await page.locator('.gallery-motto').count(),0)
  if(width===390||width===320){
    await prayer.locator('.shloka').scrollIntoViewIfNeeded()
    await prayer.screenshot({path:output+'/ganesha-prayer-'+lang+'.jpg',type:'jpeg',quality:88,animations:'disabled'})
  }
  await page.locator('.gallery-chamber').scrollIntoViewIfNeeded()
  await page.locator('.monogram-union.illuminated').waitFor()
  await page.locator('.scroll-chamber').scrollIntoViewIfNeeded()
  await page.locator('.invitation-sheet .unrolled').waitFor()
  assert.match(await page.locator('.gallery-inscription').textContent(),lang==='en'?/Sunita Tiwari/:/सुनीता तिवारी/)
  assert.equal(await page.locator('.gallery-chamber time, .scroll-chamber time').count(),0)
  assert.equal(await page.getByRole('timer').count(),0)
  if (width===390) {
    const seal=page.locator('.date-foil')
    await seal.scrollIntoViewIfNeeded()
    await page.waitForTimeout(1450)
    await page.locator('.monogram-union.illuminated').waitFor()
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    await page.screenshot({path:output+'/02-main-invitation-mobile.jpg',fullPage:true,type:'jpeg',quality:88})
    await seal.scrollIntoViewIfNeeded()
    const b=await seal.boundingBox()
    await page.mouse.move(b.x+b.width*.04,b.y+b.height/2)
    await page.mouse.down()
    await page.mouse.move(b.x+b.width*.96,b.y+b.height/2,{steps:18})
    await page.mouse.up()
  } else await page.locator('.reveal-date').click()
  const clock=page.getByRole('timer')
  await clock.waitFor()
  assert.equal(await clock.locator('strong').count(),4)
  assert.equal(await page.locator('.date-seal time').getAttribute('datetime'),'2027-01-31')
  await page.locator('.countdown-content .page-action').click()
  await page.locator('main[data-page=celebrations]').waitFor()
  await checkPetals()
  assert.equal(await page.locator('#invitation').isVisible(),false)
  const nav=page.locator('.carousel-pagination button')
  assert.equal(await nav.count(),ids.length)
  assert.equal(await page.locator('#ceremony-sangeet, #ceremony-mehendi, a[href="#ceremony-sangeet"], a[href="#ceremony-mehendi"]').count(),0)
  assert.equal(await page.locator('#guest-assistance,iframe:not(.reply-frame)').count(),0)
  assert.equal(await page.locator('iframe.reply-frame').count(),0)
  const aperture=page.locator('.jharokha')
  await aperture.scrollIntoViewIfNeeded()
  const decor=await aperture.locator('.jharokha-frame').elementHandle()
  await decor.evaluate(img=>img.decode())
  const frameBounds=await aperture.boundingBox()
  if(width===390){
    const touch=await page.context().newCDPSession(page)
    const gesture=async (dx,dy)=>{
      const b=await aperture.boundingBox()
      const x=b.x+b.width/2,y=b.y+b.height/2
      await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
      for(let step=1;step<=4;step++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+step*dx/4,y:y+step*dy/4}]})
      await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    await gesture(-95,4)
    await page.locator('#ceremony-tilak').waitFor()
    const before=await page.evaluate(()=>window.scrollY)
    await gesture(2,-95)
    await page.waitForFunction(y=>window.scrollY>y+10,before)
    assert.ok(await page.locator('#ceremony-tilak').isVisible())
    await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),before)
  }
  for (const [i,id] of ids.entries()) {
    const hall=page.locator('#ceremony-'+id)
    await nav.nth(i).focus()
    await page.keyboard.press('Enter')
    await hall.waitFor()
    assert.equal(await page.locator('.event-hall').count(),1)
    assert.equal(await nav.nth(i).getAttribute('aria-current'),'true')
    const currentFrame=await aperture.boundingBox()
    assert.equal(currentFrame.width,frameBounds.width)
    assert.equal(currentFrame.height,frameBounds.height)
    assert.ok(await decor.evaluate(img=>img.isConnected),'the decorative frame remains mounted')
    await hall.locator('.hall-painting img').evaluate(img=>img.decode())
    assert.equal(await hall.locator('.ceremony-emblem').count(),1)
    if(!reduce)await hall.locator('.hall-painting').waitFor()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
    if(width===390&&id==='jaimala'){
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.hall-painting')).opacity==='1')
      await aperture.screenshot({path:output+'/jaimala-palace-window.jpg',type:'jpeg',quality:90})
    }
  }
  await nav.nth(3).click()
  await page.locator('#celebrations .chamber-tools .language button').nth(lang==='en'?1:0).click()
  assert.match(await page.locator('#ceremony-baraat h3').textContent(),lang==='en'?/भव्य बारात आगमन/:/The Royal Baraat/)
  await page.locator('#celebrations .page-tabs button').first().click()
  assert.ok(await clock.isVisible(),'the date remains revealed when returning to the invitation')
  await page.locator('#invitation .page-tabs button').nth(1).click()
  assert.ok(await page.locator('#ceremony-baraat').isVisible(),'the selected ceremony persists on return')
  await nav.first().click()
  assert.equal(await page.locator('.farewell').count(),0)
  if(width===390){
    await page.locator('#celebrations .chamber-tools .language button').first().click()
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.hall-painting')).opacity==='1')
    await page.screenshot({path:output+'/03-royal-celebrations-mobile.jpg',fullPage:true,type:'jpeg',quality:88})
    await page.locator('#celebrations .chamber-tools .language button').last().click()
  }
  await page.locator('.farewell-next').click()
  await page.locator('main[data-page=farewell]').waitFor()
  await checkPetals()
  assert.equal(await page.locator('#celebrations').isVisible(),false)
  const finale=page.locator('.farewell')
  await finale.scrollIntoViewIfNeeded()
  assert.equal(await page.locator('.sound, audio').count(),0)
  await finale.locator('.farewell-art img').evaluate(img=>img.decode())
  await finale.locator('h2').waitFor()
  assert.match(await finale.locator('h2').innerText(),lang==='en'?/सबसे अनमोल उपहार/:/Your presence is our greatest gift/)
  assert.ok(await finale.locator('.farewell-monogram').isVisible())
  assert.equal(await finale.locator('time').getAttribute('datetime'),'2027-01-31')
  const replay = finale.getByRole('button',{name:lang==='en'?'आमंत्रण फिर देखें':'Replay Invitation',exact:true})
  assert.equal(await finale.getByRole('button',{name:/Share Invitation|आमंत्रण साझा करें/}).count(),0)
  const replayBox=await replay.boundingBox()
  assert.ok(replayBox && Math.abs(replayBox.x+replayBox.width/2-width/2)<2)
  await page.waitForFunction(()=>document.querySelector('.farewell').dataset.active==='true')
  assert.equal(await finale.locator('.farewell-water').evaluate(e=>getComputedStyle(e).animationName),reduce?'none':'farewell-water')
  if(width===390||width===1440){
    await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
    await page.waitForFunction(()=>document.querySelector('.farewell').getAnimations({subtree:true}).filter(a=>a.animationName==='farewell-reveal').every(a=>a.playState==='finished'))
    assert.ok((await finale.boundingBox()).height>=height*.85)
    if(width===390){
      await page.locator('#farewell .chamber-tools .language button').first().click()
      await finale.scrollIntoViewIfNeeded()
      await page.waitForFunction(()=>document.querySelector('.farewell').dataset.arrived==='true')
      await page.waitForFunction(()=>document.querySelector('.farewell').getAnimations({subtree:true}).filter(a=>a.animationName==='farewell-reveal').every(a=>a.playState==='finished'))
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
      await page.screenshot({path:output+'/04-farewell-mobile.jpg',fullPage:true,type:'jpeg',quality:88})
      await page.locator('#farewell .chamber-tools .language button').last().click()
    }
  }
  await replay.click()
  await page.locator('[data-scene=closed]').waitFor()
  assert.equal(await page.locator('.petals').count(),0)
  await page.locator('[data-page=invitation]').waitFor()
  assert.deepEqual(errors,[])
  console.log('Production',width+'×'+height,lang,reduce?'reduced motion':'full motion','passed')
  await page.close()
}

// Silent PCM exists only in the browser fixture. It exercises real media playback.
function testAudio(){
  const frames=16000, data=Buffer.alloc(44+frames*2)
  data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22)
  data.writeUInt32LE(8000,24);data.writeUInt32LE(16000,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34)
  data.write('data',36);data.writeUInt32LE(frames*2,40)
  return data
}

async function configuredRun() {
  development=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},cacheDir:temp,logLevel:'error'})
  await development.listen()
  const page=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'reduce'})
  const errors=[]
  await page.route('https://docs.google.com/forms/**',route=>
    route.fulfill({contentType:'text/html',body:'<p>Google Forms fixture</p>'}))
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/phase-seven-fixture.wav',route=>route.fulfill({contentType:'audio/wav',body:testAudio()}))
  await page.route('**/src/wedding.ts',async route=>{
    const response=await route.fetch()
    const body=(await response.text()).replace('music: null','music: "/phase-seven-fixture.wav"')
    await route.fulfill({response,body})
  })
  await page.goto(origin(development),{waitUntil:'networkidle'})
  await page.locator('.open-button').waitFor()
  // These entries exist only in this isolated browser's memory.
  await page.evaluate(async()=>{
    const {wedding:w}=await import('/src/wedding.ts')
    const t=(en,hi)=>({en,hi})
    w.venues.hall={name:t('Test hall','परीक्षण स्थल'),address:t('Test street','परीक्षण मार्ग'),city:t('Test town','परीक्षण नगर'),
      mapsUrl:'https://maps.app.goo.gl/Example',embedUrl:'https://www.google.com/maps/embed?pb=fixture',contactIds:['public','private']}
    w.venues.gate={name:t('Test assembly','परीक्षण सभा'),address:t('Test assembly road','परीक्षण सभा मार्ग')}
    w.weddingVenueId='hall'
    w.ceremonies.find(e=>e.id==='wedding').venueId='hall'
    w.ceremonies.find(e=>e.id==='baraat').venueId='hall'
    w.contacts.public={approved:true,role:'coordinator',phone:'+12025550100',whatsapp:'+12025550100'}
    w.contacts.private={approved:false,role:'coordinator',phone:'+12025550101'}
    Object.assign(w.ceremonies.find(e=>e.id==='engagement'),{venueId:'hall',date:'2027-01-30',time:'19:00',endTime:'20:15'})
    Object.assign(w.ceremonies.find(e=>e.id==='wedding'),{time:'18:30'})
    Object.assign(w.baraat,{assemblyVenueId:'gate',destinationVenueId:'hall',assemblyTime:'14:30',departureTime:'15:00',arrivalTime:'16:00',waypoints:[t('Test bridge','परीक्षण पुल')]})
    w.guestGuide={stay:{venueId:'hall',checkIn:t('Test check-in','परीक्षण आगमन')},travel:{airport:t('Test airport','परीक्षण हवाई अड्डा')},parking:{venueId:'gate'},contactIds:['public']}
    w.families.bride.grandparents=[t('Test elders','परीक्षण पूज्यजन')]
    w.families.groom.hometown=t('Test hometown','परीक्षण मूल निवास')
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.testClipboard=text}}})
    Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.testShare=data.url}})
  })
  await page.locator('.open-button').click()
  await page.locator('[data-page=invitation]').waitFor()
  await page.waitForFunction(()=>{const audio=document.querySelector('audio');return audio&&!audio.paused&&!audio.muted&&audio.loop})
  await page.locator('#invitation .chamber-tools .sound').click()
  assert.ok(await page.locator('audio').evaluate(audio=>audio.muted&&!audio.paused))
  await page.locator('#invitation .page-tabs button').last().click()
  await page.locator('.farewell .sound').click()
  assert.ok(await page.locator('audio').evaluate(audio=>!audio.muted&&!audio.paused))
  await page.locator('.garden-replay').click()
  await page.locator('[data-page=invitation]').waitFor()
  assert.ok(await page.locator('audio').evaluate(audio=>!audio.paused))
  await page.locator('#invitation .page-tabs button').nth(1).click()
  const pagination=page.locator('.carousel-pagination')
  const v=page.locator('#wedding-venue'), baraat=page.locator('#ceremony-baraat'), hall=page.locator('#ceremony-engagement')
  await pagination.getByRole('button',{name:'Engagement',exact:true}).click()
  await v.locator('summary').click()
  await page.locator('#guest-assistance summary').click()
  assert.equal(await hall.locator('address').textContent(),await v.locator('address').textContent())
  assert.match(await page.locator('#guest-assistance').innerText(),/Test airport/)
  assert.match(await page.locator('.letter-families').textContent(),/Test elders/)
  assert.equal(await page.locator('[href*="12025550101"]').count(),0)
  assert.equal(await v.locator('[href="tel:+12025550100"]').count(),1)
  assert.equal(await v.locator('[href="https://wa.me/12025550100"]').count(),1)
  assert.equal(await page.locator('iframe:not(.reply-frame)').count(),0)
  await v.getByRole('button',{name:'Copy address'}).click()
  assert.equal(await v.getByRole('status').innerText(),'Copied')
  assert.equal(await page.evaluate(()=>window.testClipboard),'Test street, Test town')
  await v.getByRole('button',{name:'Share location'}).click()
  assert.equal(await page.evaluate(()=>window.testShare),'https://maps.app.goo.gl/Example')
  await page.evaluate(()=>Object.defineProperty(navigator,'share',{value:undefined}))
  await v.getByRole('button',{name:'Share location'}).click()
  assert.equal(await page.evaluate(()=>window.testClipboard),'https://maps.app.goo.gl/Example')
  assert.ok(await v.getByRole('link',{name:'Share via WhatsApp'}).isVisible())
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw new Error('Denied')}})
  await v.getByRole('button',{name:'Copy address'}).click()
  assert.match(await v.getByRole('status').textContent(),/Copy unavailable/)
  const [download]=await Promise.all([page.waitForEvent('download'),hall.getByRole('button',{name:'Add to calendar'}).click()])
  const ics=await readFile(await download.path(),'utf8')
  assert.match(ics,/DTSTART:20270130T133000Z/)
  assert.match(ics,/DTEND:20270130T144500Z/)
  assert.match(await hall.getByRole('link',{name:'Google Calendar'}).getAttribute('href'),/20270130T133000Z/)
  await pagination.getByRole('button',{name:'The Royal Baraat',exact:true}).click()
  const maps=baraat.getByRole('link')
  const link=async label=>new URL(await maps.filter({hasText:label}).getAttribute('href'))
  assert.equal((await link('Navigate to Baraat Assembly Point')).searchParams.get('destination'),'Test assembly road')
  assert.equal((await link('Navigate to Wedding Venue')).searchParams.get('destination'),'Test street, Test town')
  assert.equal((await link('View procession route')).searchParams.get('waypoints'),'Test bridge')
  // Stall the embed to exercise the fallback, without sending a request to Google.
  let request
  await page.route('https://www.google.com/maps/embed**',r=>{request=r})
  await v.getByRole('button',{name:'View map'}).click()
  await v.locator('iframe').waitFor()
  await v.getByText('The map could not be displayed.',{exact:false}).waitFor({timeout:16000})
  if(request) await request.abort().catch(()=>{})
  assert.ok(await v.getByRole('link',{name:'Get Directions'}).isVisible())
  await page.locator('#celebrations .chamber-tools .language button').last().click()
  assert.match(await v.innerText(),/विवाह स्थल/)
  assert.match(await page.locator('#guest-assistance').innerText(),/परीक्षण हवाई अड्डा/)
  assert.match(await baraat.innerText(),/परीक्षण सभा/)
  await page.unroute('https://www.google.com/maps/embed**')
  await page.route('https://www.google.com/maps/embed**',r=>r.fulfill({contentType:'text/html',body:'<main>Map preview fixture</main>'}))
  await v.getByRole('button',{name:'मानचित्र देखें'}).click()
  await v.frameLocator('iframe').getByText('Map preview fixture').waitFor()
  for (const width of [320,390,430,768,1440]) {
    await page.setViewportSize({width,height:844})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  }
  await page.setViewportSize({width:390,height:844})
  await page.locator('#celebrations .chamber-tools .language button').first().click()
  await v.locator('h2').scrollIntoViewIfNeeded()
  await capture(page,'fixture-venue-en')
  assert.deepEqual(errors,[])
  console.log('Configured venues, bilingual family/travel, Baraat, maps, sharing/copying, contact consent, calendar download and Google template passed')
  await page.close()
}

try {
  if(!process.env.FAREWELL_AUDIO_ONLY)for (const args of [[390,844,'en',false],[320,568,'hi',true],[430,932,'en',true],[768,1024,'hi',true],[1440,900,'en',false]].filter(a=>!process.env.VIEWPORT || a[0]===Number(process.env.VIEWPORT))) await publicRun(...args)
  await configuredRun()
} finally {
  await browser.close()
  await development?.close()
  await production.close()
  await rm(temp,{recursive:true,force:true})
}

