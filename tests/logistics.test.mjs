import test from 'node:test'
import assert from 'node:assert/strict'
import { wedding, weddingDate } from '../src/wedding.ts'
import { safeMapUrl, venueLinks, hasVenue, ceremonyVenue, postalAddress, processionRoute, contactNumbers } from '../src/locations.ts'
import { googleCalendar, calendarFile, ceremonyDate, orderedCeremonies } from '../src/ceremonySchedule.ts'


const event = {...wedding.ceremonies[0], date:'2027-01-31', time:'00:15', endTime:'01:05'}
const place = {name:{en:'Fixture hall'}, address:{en:'Fixture street'},city:{en:'Fixture town'},pin:'123456'}
test('Confirmed invitation date and ten illustrated configured ceremonies',()=>{
  assert.equal(weddingDate('en',true),'Sunday, 31 January 2027')
  assert.match(weddingDate('hi',true),/31 जनवरी 2027/)
  assert.equal(wedding.ceremonies.length,10)
  assert.equal(orderedCeremonies(wedding.ceremonies).length,8)
  assert.ok(wedding.ceremonies.every(e=>e.description.en && e.description.hi))
})
test('Registry sharing and overrides do not mutate either shared location',()=>{
  wedding.venues.unit = place
  try {
    const one = {...event,venueId:'unit'}, two = {...event,venueId:'unit',venueOverride:{name:{en:'Alternate room'}}}
    assert.equal(ceremonyVenue(one).name.en,'Fixture hall')
    assert.equal(ceremonyVenue(two).name.en,'Alternate room')
    assert.equal(ceremonyVenue(two).address.en,place.address.en)
    assert.equal(wedding.venues.unit.name.en,'Fixture hall')
  } finally { delete wedding.venues.unit }
})
test('Postal fields require a confirmed local address; no implicit translation',()=>{
  assert.equal(postalAddress(place,'en'),'Fixture street, Fixture town, 123456')
  assert.equal(postalAddress(place,'hi'),'')
  assert.equal(hasVenue({city:{en:'Fixture town'}},'en'),false)
})
test('Only supported Google map and keyless embed links are accepted',()=>{
  const embed='https://www.google.com/maps/embed?pb=fixture'
  const short='https://maps.app.goo.gl/Example'
  assert.equal(safeMapUrl(short),short)
  assert.equal(safeMapUrl(short,true),'')
  assert.equal(safeMapUrl(embed,true),embed)
  for (const bad of ['javascript:alert(1)','http://maps.google.com/maps','https://google.com.example/maps','https://x@google.com/maps','https://www.google.com:444/maps','https://www.google.com/url?q=x','https://evil.test/maps'])
    assert.equal(safeMapUrl(bad),'')
  assert.equal(safeMapUrl('https://www.google.com/maps/embed/v1/place?key=fixture',true),'')
})
test('Directions support zero coordinates, place IDs, full addresses and guest origin',()=>{
  const url=new URL(venueLinks({...place, coordinates:{lat:0,lng:0},placeId:'Fixture_123'},'en').directions)
  assert.equal(url.searchParams.get('destination'),'0,0')
  assert.equal(url.searchParams.get('destination_place_id'),'Fixture_123')
  assert.equal(url.searchParams.has('origin'),false)
  assert.equal(new URL(venueLinks({...place,coordinates:{lat:91,lng:6}},'en').directions).searchParams.get('destination'),postalAddress(place,'en'))
  assert.equal(venueLinks({mapsUrl:'https://maps.app.goo.gl/Example'},'en').directions,'')
})
test('A procession route requires both endpoints and preserves waypoint order',()=>{
  const p=new URL(processionRoute(place,{coordinates:{lat:5,lng:6}},'en',['one','two'])).searchParams
  assert.equal(p.get('origin'),postalAddress(place,'en'))
  assert.equal(p.get('destination'),'5,6')
  assert.equal(p.get('waypoints'),'one|two')
  assert.equal(processionRoute({},place,'en',[]),'')
})
test('Only approved valid phone numbers yield actions',()=>{
  const c={phone:'+1 (202) 555-0100',whatsapp:'not a number',approved:true}
  assert.deepEqual(contactNumbers(c),{phone:'+12025550100',whatsapp:''})
  assert.deepEqual(contactNumbers({...c,approved:false}),{phone:'',whatsapp:''})
})
test('Incomplete and invalid dates cannot enable calendar actions',()=>{
  for(const e of [{...event,date:undefined}, {...event,date:'2027-02-30'},{...event,time:'24:01'},{...event,time:undefined}]){
    assert.equal(calendarFile(e,'en'),null)
    assert.equal(googleCalendar(e,'hi'),'')
  }
  assert.equal(ceremonyDate({...event,date:'bad'},'en'),'')
})
test('Calendar formats agree on Kolkata instants, title, optional end, address and map',()=>{
  const e={...event,venueOverride:place}
  const file=calendarFile(e,'hi')
  assert.match(file,/DTSTART:20270130T184500Z/)
  assert.match(file,/DTEND:20270130T193500Z/)
  assert.match(file,/SUMMARY:अनामिका/)
  assert.equal(file.split('\r\n').every(line=>Buffer.byteLength(line)<=75),true)
  assert.ok(calendarFile(e,'en').includes('LOCATION:Fixture hall\\, Fixture street'))
  const q=new URL(googleCalendar(e,'en')).searchParams
  assert.equal(q.get('dates'),'20270130T184500Z/20270130T193500Z')
  assert.equal(q.get('ctz'),'Asia/Kolkata')
  assert.match(q.get('details'),/google.com\/maps/)
  assert.match(q.get('location'),/Fixture street/)
})
test('No duration is invented; explicit overnight end dates work',()=>{
  const e={...event,time:'23:30',endTime:'01:00'}
  assert.doesNotMatch(calendarFile(e,'en'),/DTEND:/)
  assert.match(calendarFile({...e,endDate:'2027-02-01'},'en'),/DTEND:20270131T193000Z/)
  const [a,b]=new URL(googleCalendar({...e,endTime:undefined},'en')).searchParams.get('dates').split('/')
  assert.equal(a,b)
})
test('Sort same-day times while preserving undated slots and filtering visibility',()=>{
  const events=[{...event,id:'late',time:'12:00'},{...event,id:'pending',date:undefined},{...event,id:'early',time:'09:00'},{...event,visible:false},{...event,id:'private',invitationGroup:'x'}]
  assert.deepEqual(orderedCeremonies(events).map(e=>e.id),['early','pending','late'])
  assert.equal(orderedCeremonies(events,['x']).length,4)
})


test('Confirmed date groups, simultaneous events and post-midnight Kolkata calendar instants',()=>{
  const byId=Object.fromEntries(wedding.ceremonies.map(e=>[e.id,e]))
  assert.deepEqual(orderedCeremonies(wedding.ceremonies).map(e=>e.id),
    ['engagement','tilak','haldi','baraat','jaimala','reception','wedding','vidaai'])
  assert.equal(byId.jaimala.time,byId.reception.time)
  assert.match(calendarFile(byId.wedding,'en'),/DTSTART:20270131T193000Z/)
  assert.match(calendarFile(byId.wedding,'en'),/DTEND:20270131T223000Z/)
  assert.match(calendarFile(byId.vidaai,'hi'),/DTEND:20270131T233000Z/)
  assert.match(ceremonyDate(byId.wedding,'hi'),/1 फ़रवरी 2027|1 फरवरी 2027/)
  assert.equal(hasVenue(ceremonyVenue(byId.mehendi),'en'),false)
  assert.equal(postalAddress(ceremonyVenue(byId.engagement),'en'),'Bhatapara, Chhattisgarh, 493118, India')
  assert.match(venueLinks(ceremonyVenue(byId.engagement),'en').directions,/Skysun/)
})

test('Public itinerary keeps the confirmed dates, times, venues and Maps searches',()=>{
  assert.deepEqual(wedding.ceremonies.map(({id,date,time,endTime,venueId})=>[id,date,time,endTime,venueId]),[
    ['engagement','2027-01-29','12:00','15:00','skysun'],
    ['sangeet','2027-01-29','15:00','17:00','skysun'],
    ['tilak','2027-01-29','18:00','21:00','skysun'],
    ['mehendi','2027-01-30','18:00','20:00',undefined],
    ['haldi','2027-01-31','11:00','14:00','padma'],
    ['baraat','2027-01-31','17:00','20:00','padma'],
    ['jaimala','2027-01-31','20:00','21:00','padma'],
    ['reception','2027-01-31','20:00','23:30','padma'],
    ['wedding','2027-02-01','01:00','04:00','padma'],
    ['vidaai','2027-02-01','04:00','05:00','padma'],
  ])
  assert.equal(postalAddress(wedding.venues.skysun,'en'),'Bhatapara, Chhattisgarh, 493118, India')
  assert.equal(postalAddress(wedding.venues.padma,'en'),
    'Naka No. 1, Tarenga Road, beside Gurukul School, Bhatapara, Chhattisgarh, 493118, India')
  for(const [id,name] of [['skysun','Skysun Hotel'],['padma','Padma Resort']]){
    const venue=wedding.venues[id]
    const map=new URL(venueLinks(venue,'en').open)
    assert.equal(map.origin,'https://www.google.com')
    assert.equal(map.pathname,'/maps/search/')
    assert.equal(map.searchParams.get('query'),name+' Bhatapara Chhattisgarh 493118')
    assert.ok(venueLinks(venue,'hi').directions)
  }
})


test('Paused ceremonies suppress calendars and can be restored with one flag',()=>{
  const paused = wedding.ceremonies.filter(event=>event.enabled===false)
  assert.deepEqual(paused.map(event=>event.id),['sangeet','mehendi'])
  for(const event of paused){
    assert.equal(calendarFile(event,'en'),null)
    assert.equal(googleCalendar(event,'hi'),'')
    assert.ok(calendarFile({...event,enabled:true},'en'))
  }
  assert.deepEqual(orderedCeremonies(wedding.ceremonies.map(event=>({...event,enabled:true}))).map(event=>event.id),
    ['engagement','sangeet','tilak','mehendi','haldi','baraat','jaimala','reception','wedding','vidaai'])
})
