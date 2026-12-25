// Addresses, route and fares. Prices come only from bbl-pricing.js, rebuilt from RideWave's tables by src/match-ridewave.js.
// Google address suggestions, map and driving distance run on boulderblack.com; elsewhere the built-in place list is used.
window.BBLTrip=(()=>{
const P=window.BBL_PRICING,KEY='AIzaSyBcOFR4VbAcSn5Q0my5deeEz7JwLZOxiaI';
const DIA={name:'Denver International Airport',address:'Denver International Airport, 8500 Peña Blvd, Denver, CO 80249, USA'};
const SIDE={UA:'west',DL:'west',NK:'west',AM:'west',AF:'west',BA:'west',LH:'west',WK:'west',WN:'east',F9:'east',AA:'east',AS:'east',B6:'east',AC:'east',EI:'east',DE:'east',IB:'east',JL:'east',KL:'east',N0:'east',SY:'east',Y4:'east',WS:'east'};
// City entries are stand-ins for a street address, used only where Google is not running.
// Boulder's point is an ordinary address, clear of the Folsom Field venue area.
const metro=[['Boulder',40.0275,-105.2519],['Denver',39.7392,-104.9903],['Aurora',39.7294,-104.8319],['Broomfield',39.9205,-105.0867],['Centennial',39.5804,-104.8768],['Golden',39.7555,-105.2211],['Highlands Ranch',39.5536,-104.9692],['Lafayette',39.9936,-105.0897],['Lakewood',39.7047,-105.0814],['Littleton',39.6133,-105.0166],['Longmont',40.168,-105.108],['Louisville',39.9778,-105.1319],['Parker',39.51,-104.78],['Westminster',39.8367,-105.0372]].map(([name,lat,lng])=>({name,address:name+', CO, USA',lat,lng}));
const towns=[...new Map(P.mountainZones.map(z=>[z.name,z])).values()].map(z=>({name:z.name,address:z.name+', CO, USA',lat:z.lat,lng:z.lng,flat:z.flat})).sort((a,b)=>a.name.localeCompare(b.name));
const mid=(z,i)=>z.poly?z.poly.reduce((n,p)=>n+p[i],0)/z.poly.length:i?z.lng:z.lat;
const venues=P.stadiumZones.map(z=>({name:z.name.replace("'",'’'),address:z.name,lat:mid(z,0),lng:mid(z,1)}));
const all=[DIA,...metro,...towns,...venues];
let minutes=null,flight='',maps=false,down=false,map,line,svc,det,tok;
const side=()=>SIDE[flight.trim().toUpperCase().slice(0,2)]==='east'?P.diaEast:P.diaWest;
Object.assign(DIA,P.diaWest);
// Airlines and their side of the terminal, as on the current site.
const AIR={'Aer Lingus':'EI','Aeromexico':'AM','Air Canada':'AC','Air France':'AF','Alaska Airlines':'AS','American Airlines':'AA','British Airways':'BA','Condor':'DE','Delta':'DL','Edelweiss':'WK','Frontier Airlines':'F9','Iberia':'IB','Japan Airlines':'JL','JetBlue':'B6','KLM':'KL','Lufthansa':'LH','Norse Atlantic':'N0','Southwest Airlines':'WN','Spirit Airlines':'NK','Sun Country':'SY','United Airlines':'UA','Volaris':'Y4','WestJet':'WS'};
const airlines=Object.keys(AIR),popular=['United Airlines','Southwest Airlines','Frontier Airlines','Delta','American Airlines','Alaska Airlines'],terminal=n=>SIDE[AIR[n]]==='east'?'East':'West';
const isDIA=p=>{const a=(p.name+' '+p.address).toLowerCase(),b=P.diaBounds;return /denver international airport|jeppesen terminal/.test(a)||(p.lat>=b.latMin&&p.lat<=b.latMax&&p.lng>=b.lngMin&&p.lng<=b.lngMax)};
const spot=p=>p&&isDIA(p)?{...p,address:DIA.address,...(p.airline?terminal(p.airline)==='East'?P.diaEast:P.diaWest:side())}:p;
const find=n=>all.find(p=>p.name===n)||null;
const money=n=>'$'+n.toLocaleString('en-US',Number.isInteger(n)?{}:{minimumFractionDigits:2,maximumFractionDigits:2});
const data=(a,b)=>({pickup:a.address,dropoff:b.address,pickupLat:a.lat,pickupLng:a.lng,dropoffLat:b.lat,dropoffLng:b.lng});
const REQ={amount:'By request',why:'Call or text (720) 326-4652 and we’ll quote this trip.',kind:'request'};
// a, b: places. miles: Google's driving distance, or null until it is known.
const quote=(a,b,miles,busy)=>{a=spot(a);b=spot(b);const d=data(a,b),m=P.mountainRuleFor(d);
 if(m)return{amount:money(m.amount),why:'Flat fare, '+m.name,kind:'flat'};
 const placed=a.lat!=null&&b.lat!=null;
 if(!placed)return{amount:'',why:'The live site prices this from the exact address.',kind:'later'};
 if(P.adminRequestGate&&P.openCountryFor(d))return REQ;
 const s=P.stadiumRuleFor(d);if(s&&s.flat)return{amount:money(P.stadiumFare),why:'Flat fare, '+s.name.replace("'",'’'),kind:'flat'};
 if(miles!=null){const r=P.priceRide(miles,d);return r.openCountry?REQ:{amount:money(r.fare),why:miles.toFixed(1)+' miles by road',kind:'miles'}}
 if(maps&&busy)return{amount:'',why:'Working out your fare…',kind:'busy'};
 return{amount:'',why:maps||down?'We’ll text you your fare before the ride.':'Priced by driving distance on the live site.',kind:'later'}};
const hourly=(a,h)=>{a=spot(a);if(a.lat!=null){const d=data(a,a),e=P.hourlyEligibility(d);if(!e.allowed)return{amount:'By request',why:'Hourly rides start in the Denver metro. Call or text for a quote.',kind:'request'}}
 return{amount:money(P.hourlyFare(h)),why:h+' hours, driver included',kind:'flat'}};

// Google Maps
// real: bookings are sent. The private test copy runs Google too, but sends nothing.
const real=/^(www\.)?boulderblack\.com$/.test(location.hostname),live=real||/^([a-z0-9]+--)?boulder-black-line-test\.netlify\.app$/.test(location.hostname);
const start=ready=>{if(!live&&!window.google?.maps)return;const go=()=>{maps=true;svc=new google.maps.places.AutocompleteService();det=new google.maps.places.PlacesService(document.createElement('div'));ready()};
 window.gm_authFailure=()=>{maps=false;down=true;ready()};if(window.google?.maps)return go();
 window.__bblMaps=go;
 const s=document.createElement('script');s.async=true;s.onerror=window.gm_authFailure;s.src=`https://maps.googleapis.com/maps/api/js?key=${KEY}&libraries=places&callback=__bblMaps&loading=async`;document.head.append(s)};
const suggest=q=>new Promise(ok=>{if(!maps||q.length<3)return ok([]);tok=tok||new google.maps.places.AutocompleteSessionToken();
 svc.getPlacePredictions({input:q,sessionToken:tok,componentRestrictions:{country:'us'},bounds:new google.maps.LatLngBounds(new google.maps.LatLng(39.30,-105.45),new google.maps.LatLng(40.20,-104.40))},(r,s)=>{if(s==='REQUEST_DENIED'){window.gm_authFailure?.();return ok([])}ok(s==='OK'?r.map(p=>({id:p.place_id,main:p.structured_formatting.main_text,sub:p.structured_formatting.secondary_text||''})):[])})});
const resolve=id=>new Promise(ok=>{det.getDetails({placeId:id,sessionToken:tok,fields:['formatted_address','geometry','name','types']},(p,s)=>{tok=null;if(s!=='OK'||!p?.geometry)return ok(null);
 const r={name:p.name||p.formatted_address,address:p.formatted_address||p.name,lat:p.geometry.location.lat(),lng:p.geometry.location.lng()};if(isDIA(r))return ok(DIA);
 if((p.types||[]).some(t=>/street_address|premise|route/.test(t)))r.name=r.address.replace(/, USA$/,'');ok(r)})});
// The route line is drawn only while its box is on screen, and again whenever the box comes back.
// A map fitted while hidden keeps a size of zero, and the line ends up out of view.
let drawn=null,shown=null,watch;
const paint=el=>{if(!drawn||!el.offsetWidth)return;map=map||new google.maps.Map(el,{center:P.denverCenter,zoom:10,disableDefaultUI:true,gestureHandling:'none',clickableIcons:false});
 if(shown!==drawn){line?.setMap(null);line=new google.maps.DirectionsRenderer({map,preserveViewport:true,polylineOptions:{strokeColor:'#14171a',strokeWeight:5}});line.setDirections(drawn);shown=drawn}
 map.fitBounds(drawn.routes[0].bounds,28)};
const draw=el=>{el.hidden=false;if(!watch){let w=0;watch=new ResizeObserver(()=>{const n=el.offsetWidth;if(n===w)return;w=n;if(n)requestAnimationFrame(()=>{window.google?.maps?.event?.trigger?.(map||{},'resize');paint(el)})});watch.observe(el)}paint(el)};
const route=(a,b,via=[])=>new Promise(done=>{if(!maps)return done(null);
 // Google can go quiet on a weak connection: give up after 8 seconds and ignore a late answer.
 let over=false;const ok=m=>{if(over)return;over=true;clearTimeout(late);done(m)},late=setTimeout(()=>ok(null),8000);a=spot(a);b=spot(b);const L=p=>new google.maps.LatLng(p.lat,p.lng);
 new google.maps.DirectionsService().route({origin:L(a),destination:L(b),waypoints:via.map(p=>({location:L(spot(p)),stopover:true})),travelMode:google.maps.TravelMode.DRIVING},(r,s)=>{if(over)return;if(s!=='OK'||!r?.routes?.[0])return ok(null);
  drawn=r;minutes=r.routes[0].legs.reduce((n,l)=>n+(l.duration?.value||0)/60,0)||null;ok(r.routes[0].legs.reduce((n,l)=>n+l.distance.value/1609.344,0))})});
// The rider's own location, as an address. Null when it is off, unavailable or outside the area we serve.
const here=()=>new Promise(ok=>{if(!navigator.geolocation)return ok(null);const stop=setTimeout(()=>ok(null),17000),end=p=>{clearTimeout(stop);ok(p)};
 navigator.geolocation.getCurrentPosition(async({coords:{latitude:lat,longitude:lng}})=>{if(!(lat>38&&lat<41&&lng>-107.6&&lng<-104.2))return end(null);
  const plain={name:'Current location',address:`Current location (${lat.toFixed(5)}, ${lng.toFixed(5)})`,lat,lng};
  // Give Google a moment to load; without it, or if it never answers, keep the location itself.
  for(let i=0;api.pending&&!maps&&!down&&i<20;i++)await new Promise(r=>setTimeout(r,150));
  if(!maps)return end(plain);setTimeout(()=>end(plain),3500);
  new google.maps.Geocoder().geocode({location:{lat,lng}},(r,s)=>{if(s!=='OK'||!r?.length)return end(plain);const g=r.find(x=>(x.types||[]).some(t=>/street_address|premise/.test(t)))||r[0];
   const p={name:g.formatted_address.replace(/, USA$/,''),address:g.formatted_address,lat,lng};end(isDIA(p)?DIA:p)})},()=>end(null),{enableHighAccuracy:true,timeout:10000,maximumAge:60000})});
const api={draw,airlines,popular,terminal,here,real,spot,get minutes(){return minutes},get down(){return down},pending:live||!!window.google?.maps,DIA,metro,towns,venues,find,quote,hourly,money,start,suggest,resolve,route,isDIA,get maps(){return maps},set flight(v){flight=v}};return api})();
