// Confirmed Kolkata wall times. Keep the announcement date in wedding.ts.
export const confirmedSlots = [
  {id:'engagement',date:'2027-01-29',time:'12:00',endTime:'15:00',venueId:'skysun'},
  {id:'sangeet',enabled:false,date:'2027-01-29',time:'15:00',endTime:'17:00',venueId:'skysun'},
  {id:'tilak',date:'2027-01-29',time:'18:00',endTime:'21:00',venueId:'skysun'},
  {id:'mehendi',enabled:false,date:'2027-01-30',time:'18:00',endTime:'20:00'},
  {id:'haldi',date:'2027-01-31',time:'11:00',endTime:'14:00',venueId:'padma'},
  {id:'baraat',date:'2027-01-31',time:'17:00',endTime:'20:00',venueId:'padma'},
  {id:'jaimala',date:'2027-01-31',time:'20:00',endTime:'21:00',venueId:'padma',title:{en:'Jaimala',hi:'जयमाला'}},
  {id:'reception',date:'2027-01-31',time:'20:00',endTime:'23:30',venueId:'padma'},
  {id:'wedding',date:'2027-02-01',time:'01:00',endTime:'04:00',venueId:'padma',title:{en:'Wedding / Phere',hi:'शुभ विवाह / फेरे'}},
  {id:'vidaai',date:'2027-02-01',time:'04:00',endTime:'05:00',venueId:'padma',title:{en:'Vidaai',hi:'विदाई'}},
] as const

const city={en:'Bhatapara',hi:'भाटापारा'},state={en:'Chhattisgarh',hi:'छत्तीसगढ़'},country={en:'India',hi:'भारत'}
const shared = {city,state,country,pin:'493118',embedUrl:'',mapsVerificationPending:true}
export const skysun = {...shared,id:'skysun',name:{en:'Skysun Hotel',hi:'स्काईसन होटल'},
  address:{en:'',hi:''},mapsUrl:'https://www.google.com/maps/search/?api=1&query=Skysun+Hotel+Bhatapara+Chhattisgarh+493118'}
export const padma = {...shared,name:{en:'Padma Resort',hi:'पद्मा रिसॉर्ट'},
  address:{en:'Naka No. 1, Tarenga Road, beside Gurukul School',hi:'नाका नंबर 1, तरेंगा रोड, गुरुकुल स्कूल के पास'},
  mapsUrl:'https://www.google.com/maps/search/?api=1&query=Padma+Resort+Bhatapara+Chhattisgarh+493118'}
