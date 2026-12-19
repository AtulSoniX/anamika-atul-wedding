import assert from 'node:assert/strict'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium,devices} from 'playwright-core'
import {build,preview} from 'vite'

const base = '/wedding-test/'
const outDir = await mkdtemp(join(tmpdir(),'wedding-pages-'))
const formUrl = 'https://docs.google.com/forms/d/e/test-wedding/viewform'
process.env.VITE_PAGES_BASE = base
process.env.PAGES_SITE_URL = 'https://example.github.io' + base
process.env.VITE_RSVP_FORM_URL = formUrl
process.env.VITE_RSVP_NAME_ENTRY = 'entry.123'
process.env.VITE_RSVP_GUEST_ID_ENTRY = 'entry.456'

let server,browser
try {
  await build({build:{outDir},logLevel:'error'})
  server = await preview({build:{outDir},preview:{host:'127.0.0.1',port:0},logLevel:'error'})
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  const context = await browser.newContext({...devices['Pixel 7'],viewport:{width:320,height:568},reducedMotion:'reduce'})
  const page = await context.newPage()
  const failures = []
  page.on('response',r=>{ if(r.status()>=400) failures.push(r.url()) })
  page.on('pageerror',error=>failures.push(error.message))
  let embeddedMessage = 'Google Forms test responder'
  await context.route(formUrl+'**',route=>{
    const embedded = new URL(route.request().url()).searchParams.get('embedded') === 'true'
    return route.fulfill({contentType:'text/html',body:'<p>'+(embedded?embeddedMessage:'Google Forms direct responder')+'</p>'})
  })
  await page.goto(origin+base)
  await page.getByText('Dear Friends & Family',{exact:true}).waitFor()
  assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),'https://example.github.io'+base+'art/wedding-preview.jpg')
  const name = "D’Souza & Friends + Co. #2 (100% ready, %20)"
  const nameHi = 'परीक्षण परिवार & मित्र + साथी #२'
  const params = new URLSearchParams({name,nameHi,lang:'hi',guestId:'G-042'})
  const link = origin+base+'?'+params
  const encodedMessage = 'https://wa.me/?text='+encodeURIComponent('Wedding invitation\n'+link)
  const linkFromMessage = new URL(encodedMessage).searchParams.get('text').split('\n').at(-1)
  const html = await (await context.request.get(linkFromMessage)).text()
  assert.ok(html.includes('https://example.github.io'+base+'art/wedding-preview.jpg'))
  assert.ok(html.includes('property="og:url" content="https://example.github.io'+base+'"'))
  assert.ok(html.includes('31 January 2027'))
  assert.ok(!html.includes(name)&&!html.includes(nameHi))
  const image = await context.request.get(origin+base+'art/wedding-preview.jpg')
  assert.equal(image.status(),200)
  assert.match(image.headers()['content-type'],/^image\/jpeg/)
  await page.goto(linkFromMessage)
  await page.getByText('प्रिय '+nameHi,{exact:true}).waitFor()
  await page.locator('.topline .language button').first().click()
  await page.getByText('Dear '+name,{exact:true}).waitFor()
  await page.locator('.open-button:not(:disabled)').click()
  await page.locator('[data-scene=courtyard]').waitFor()
  assert.equal(await page.locator('.event-hall').count(),8)
  await page.locator('.rsvp-shortcut').click()
  const reply = page.locator('#rsvp .reply-action')
  const iframe = page.locator('#rsvp .reply-frame')
  const embedded = page.frameLocator('#rsvp .reply-frame')
  await embedded.getByText('Google Forms test responder').waitFor()
  const iframeUrl = new URL(await iframe.getAttribute('src'))
  assert.equal(iframeUrl.searchParams.get('entry.123'),name)
  assert.equal(iframeUrl.searchParams.get('entry.456'),'G-042')
  assert.equal(iframeUrl.searchParams.get('embedded'),'true')
  assert.ok((await iframe.boundingBox()).width <= 320)
  assert.equal(await page.locator('#rsvp form').count(),0)
  assert.equal(await reply.innerText(),'Open RSVP Form')
  let url = new URL(await reply.getAttribute('href'))
  assert.equal(url.searchParams.get('entry.123'),name)
  assert.equal(url.searchParams.get('entry.456'),'G-042')
  embeddedMessage = 'Updated Google Forms test responder'
  await page.locator('.chamber-tools .language button').last().click()
  await embedded.getByText(embeddedMessage).waitFor()
  assert.equal(new URL(await iframe.getAttribute('src')).searchParams.get('entry.123'),nameHi)
  url = new URL(await reply.getAttribute('href'))
  assert.equal(url.searchParams.get('entry.123'),nameHi)
  const farewell = page.locator('.farewell')
  assert.ok(await farewell.getByRole('button',{name:'आमंत्रण फिर देखें',exact:true}).isVisible())
  assert.equal(await farewell.getByRole('button',{name:/Share Invitation|आमंत्रण साझा करें/}).count(),0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
  await Promise.all([page.waitForURL(formUrl+'**'),reply.click()])
  await page.getByText('Google Forms direct responder').waitFor()
  assert.equal(new URL(page.url()).searchParams.get('entry.123'),nameHi)
  assert.equal(new URL(page.url()).searchParams.get('embedded'),null)
  await page.goBack()
  const restored = new URL(page.url())
  assert.equal(restored.searchParams.get('lang'),'hi')
  assert.equal(restored.searchParams.get('nameHi'),nameHi)
  assert.deepEqual(failures,[])
  console.log('Static Pages subpath, encoded WhatsApp message, bilingual greetings, live embedded Forms, prefill and direct fallback, generic preview metadata, and mobile farewell controls passed.')
} finally {
  await browser?.close()
  if(server)await new Promise(resolve=>server.httpServer.close(resolve))
  await rm(outDir,{recursive:true,force:true})
}
