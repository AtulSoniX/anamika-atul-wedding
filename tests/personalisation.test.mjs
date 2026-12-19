import test from 'node:test'
import assert from 'node:assert/strict'
import {googleFormLink,guestName,readInvitation} from '../src/invitation.ts'

const form = {url:'https://docs.google.com/forms/d/e/fixture/viewform?entry.111=sample#page',nameEntry:'entry.111',guestIdEntry:'entry.222'}

test('Invitation parameters preserve Hindi names and encode metacharacters in Google Forms prefill',()=>{
  const guest = readInvitation(new URLSearchParams({name:'  R & S  ',nameHi:'मिश्रा परिवार',lang:'hi',guestId:'G-1'}))
  assert.equal(guest.language,'hi')
  assert.equal(guestName(guest,'en'),'R & S')
  assert.equal(guestName(guest,'hi'),'मिश्रा परिवार')
  for(const lang of ['en','hi']){
    const url = new URL(googleFormLink(form,guest,lang))
    assert.equal(url.searchParams.get('entry.111'),guestName(guest,lang))
    assert.equal(url.searchParams.get('entry.222'),'G-1')
    assert.equal(url.hash,'')
  }
})

test('Generic invitations leave the name blank and missing setup produces no RSVP link',()=>{
  const guest = readInvitation(new URLSearchParams('guestId=%26unsafe'))
  assert.equal(guestName(guest,'hi'),'')
  assert.equal(guest.guestId,'')
  assert.equal(new URL(googleFormLink(form,guest,'en')).search,'?usp=pp_url')
  for(const url of ['','http://docs.google.com/forms/d/e/id/viewform','https://forms.gle/example',
    'https://docs.google.com.example.org/forms/d/e/id/viewform','https://docs.google.com/forms/d/e/id/edit']){
    assert.equal(googleFormLink({...form,url},guest,'en'),'')
  }
  assert.equal(googleFormLink({...form,nameEntry:'invalid'},guest,'en'),'')
})

test('Sheets-style encoded links decode exactly once and preserve reserved characters',()=>{
  const input = 'आर्या & O\'Neil + #2 (100%) %20 👋'
  const guest = readInvitation(new URLSearchParams('name='+encodeURIComponent(input)))
  assert.equal(guest.name,input)
  assert.equal(readInvitation(new URLSearchParams('name=Alok+Singh')).name,'Alok Singh')
  const long = 'a'.repeat(119)+'👋'+'x'
  assert.equal(readInvitation(new URLSearchParams('name='+encodeURIComponent(long))).name,long.slice(0,-1))
})
