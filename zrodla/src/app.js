'use strict';{
const LS=(()=>{try{localStorage.setItem('_t','1');return localStorage}catch(e){const m={};return{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v},removeItem:k=>{delete m[k]}}}})();
const clone=o=>JSON.parse(JSON.stringify(o)),app=document.getElementById('app');
const rd=(k,d)=>{try{return JSON.parse(LS.getItem(k))??d}catch(e){return d}};
let D=clone(DEFAULT),server=DEFAULT,edited=false;
const valid=d=>d&&d.nodes&&d.start&&d.nodes[d.start]&&d.roles&&Object.values(d.nodes).every(n=>n&&(Array.isArray(n.options)||Array.isArray(n.steps)||Array.isArray(n.of)));
// Parowanie urządzeń trzymamy osobno, żeby nie blokowało nowych ścieżek z serwera.
const pairs=rd('sprzet.role',null)||{};
const withRoles=d=>{for(const k in DEFAULT.roles)d.roles[k]??=clone(DEFAULT.roles[k]);for(const k in pairs)if(d.roles[k])d.roles[k].entity=pairs[k];return d};
const put=(k,v)=>{try{LS.setItem(k,JSON.stringify(v));return true}catch(e){toast('Nie udało się zapisać zmian w tym telefonie.')}};
{const l=rd('sprzet.sciezki',null),old=n=>{let h=0;for(const c of JSON.stringify(n))h=(h*31+c.charCodeAt(0))|0;return h==417032199};
 if(valid(l)){if(!rd('sprzet.role',null)){for(const k in l.roles)if(l.roles[k].entity&&l.roles[k].entity!=(DEFAULT.roles[k]||{}).entity)pairs[k]=l.roles[k].entity;put('sprzet.role',pairs)}
  if(old(l.nodes))LS.removeItem('sprzet.sciezki');else{D=l;edited=true}}withRoles(D)}
const save=()=>{edited=true;put('sprzet.sciezki',D)};
function h(t,a,...c){const e=document.createElement(t);for(const k in a||{}){const v=a[k];if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k=='value')e.value=v;else if(v===true)e.setAttribute(k,'');else e.setAttribute(k,v)}
 for(const x of c.flat(9))if(x!=null&&x!==false)e.append(x);return e}
const btn=(cls,on,...c)=>h('button',{type:'button',class:cls,onclick:on},...c);
let tt;function toast(m,undo){let t=document.getElementById('toast');t.replaceChildren(h('span',{},m));if(undo)t.append(h('button',{onclick:()=>{undo();t.classList.remove('v')}},'Cofnij'));t.classList.add('v');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('v'),undo?9000:4500)}

/* ---------- Home Assistant (WebSocket) ---------- */
const HA={ws:null,st:'off',err:'',states:{},n:1,wait:{},conf:rd('sprzet.ha',{url:'',token:''}),
 ready(){return this.st=='on'},
 set(s,e){const ch=this.st!=s||this.err!=(e||'');this.st=s;this.err=e||'';const x=document.getElementById('hadot');if(x)x.className='dot '+(s=='on'?'on':s=='err'?'err':'');if(ch&&['on','err'].includes(s)&&(S.v=='set'||S.v=='go'))render(true)},
 connect(){const c=this.conf;if(!c.url||!c.token)return Promise.resolve(false);if(this.ws&&this.ws.readyState<2)return this.p;
  let base=c.url.trim().replace(/\/+$/,'');if(!/^https?:\/\//.test(base))base='https://'+base;
  if(location.protocol=='https:'&&base.startsWith('http:')){this.set('err','Ta aplikacja działa przez https, więc przeglądarka zablokuje adres http. Podaj adres Home Assistanta zaczynający się od https.');return Promise.resolve(false)}
  this.set('wait');return this.p=new Promise(res=>{let ws;try{ws=new WebSocket(base.replace(/^http/,'ws')+'/api/websocket')}catch(e){this.set('err','Nieprawidłowy adres.');return res(false)}
   this.ws=ws;let bad='';const to=setTimeout(()=>{bad='Home Assistant nie odpowiada.';ws.close()},9000);
   ws.onmessage=async ev=>{const m=JSON.parse(ev.data);
    if(m.type=='auth_required')ws.send(JSON.stringify({type:'auth',access_token:c.token.trim()}));
    else if(m.type=='auth_invalid'){bad='Home Assistant odrzucił token. Utwórz nowy i wklej go jeszcze raz.';ws.close()}
    else if(m.type=='auth_ok'){try{const l=await this.send({type:'get_states'});this.states={};l.forEach(s=>this.states[s.entity_id]=s);clearTimeout(to);this.set('on');res(true);this.send({type:'subscribe_events',event_type:'state_changed'}).catch(()=>{})}catch(e){bad='Nie udało się pobrać urządzeń.';ws.close()}}
    else if(m.type=='event'){const d=m.event.data;if(d&&d.entity_id){if(d.new_state)this.states[d.entity_id]=d.new_state;else delete this.states[d.entity_id]}}
    else if(m.type=='result'&&this.wait[m.id]){const w=this.wait[m.id];delete this.wait[m.id];m.success?w[0](m.result):w[1](Error(m.error&&m.error.message||'Błąd'))}};
   ws.onclose=()=>{clearTimeout(to);if(this.ws!==ws)return res(false);this.ws=null;for(const i in this.wait)this.wait[i][1](Error('Połączenie z Home Assistantem zostało przerwane.'));this.wait={};this.set('err',bad||'Brak połączenia z Home Assistantem. Sprawdź adres i Wi-Fi.');res(false)}})},
 send(o){return new Promise((a,b)=>{if(!this.ws||this.ws.readyState!=1)return b(Error('Brak połączenia z Home Assistantem.'));const id=this.n++;const t=setTimeout(()=>{delete this.wait[id];b(Error('Home Assistant nie odpowiedział na czas.'))},15000);this.wait[id]=[r=>{clearTimeout(t);a(r)},e=>{clearTimeout(t);b(e)}];this.ws.send(JSON.stringify({id,...o}))})},
 call(domain,service,entity,data){return this.send({type:'call_service',domain,service,service_data:data||{},target:{entity_id:entity}})}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&HA.st!='on')HA.connect()});
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[^a-z0-9+]/g,'');
const target=a=>a.target&&a.target[0]=='@'?(D.roles[a.target.slice(1)]||{}).entity||'':a.target||'';
const usable=a=>HA.ready()&&!!HA.states[target(a)];
const OFF=['off','standby','unavailable','unknown'];
const DO={on:'Włącz (urządzenie, scena, skrypt, przycisk)',off:'Wyłącz',source:'Wybierz źródło / aplikację',vol:'Głośniej / ciszej',app:'Uruchom aplikację (Android TV)',home:'Wybudź / Home (Android TV)',play:'Odtwarzaj',pause:'Pauza',reload:'Przeładuj integrację urządzenia'};
const until=async(f,ms)=>{const e=Date.now()+ms;while(Date.now()<e){if(f())return true;await new Promise(r=>setTimeout(r,300))}return false};
// Zwraca true (HA potwierdził), null (wysłane, bez potwierdzenia); rzuca błąd przy niepowodzeniu.
async function run(a,dir){const r=await run1(a,dir);if(a.wake){const w={do:'home',target:a.wake};if(usable(w))run1(w).catch(()=>{})}return r}
async function run1(a,dir){const e=target(a),d=e.split('.')[0],stt=()=>(HA.states[e]||{}).state;
 if(!HA.states[e])throw Error('Home Assistant nie widzi tego urządzenia.');
 if(stt()=='unavailable'&&!['on','reload','home','app'].includes(a.do))throw Error('Urządzenie jest teraz niedostępne w Home Assistancie.');
 switch(a.do){
 case'on':if(d=='scene'||d=='script'){await HA.call(d,'turn_on',e);return null}
  if(d=='button'||d=='input_button'){await HA.call(d,'press',e);return null}
  if(!OFF.includes(stt()))return true;await HA.call('homeassistant','turn_on',e);return await until(()=>!OFF.includes(stt()),12000)||null;
 case'off':await HA.call('homeassistant','turn_off',e);return await until(()=>['off','standby'].includes(stt()),8000)||null;
 case'source':{const l=(HA.states[e].attributes||{}).source_list||[];const v=l.find(x=>norm(x)==norm(a.value))||l.find(x=>norm(a.value)&&(norm(x).includes(norm(a.value))||(norm(x).length>2&&norm(a.value).includes(norm(x)))));
  if(!v)throw Error(l.length?`Na liście źródeł nie ma „${a.value}”. Wybierz właściwe w trybie edycji.`:'Urządzenie nie podaje listy źródeł. Sprawdź, czy jest włączone.');
  await HA.call('media_player','select_source',e,{source:v});return await until(()=>((HA.states[e]||{}).attributes||{}).source==v,8000)||null}
 case'vol':await HA.call('media_player',dir>0?'volume_up':'volume_down',e);return null;
 case'home':await HA.call('remote','send_command',e,{command:'HOME'});return null;
 case'app':await HA.call('remote','turn_on',e,{activity:a.value});return null;
 case'play':await HA.call('media_player','media_play',e);return null;
 case'pause':await HA.call('media_player','media_pause',e);return null;
 case'reload':await HA.call('homeassistant','reload_config_entry',e);return null}
 throw Error('Nieznane działanie.')}

/* ---------- nawigacja ---------- */
// S: v=map|go|done|edit|node|set ; trail=[id..] ; i=krok ; ph=step|ask|prob|fix|end ; p=problem ; x=rada
let S={v:'map',trail:[D.start]};
const go=(n,rep)=>{S=n;try{history[rep?'replaceState':'pushState'](clone(S),'')}catch(e){}render()};
addEventListener('popstate',e=>{S=e.state&&okState(e.state)?e.state:{v:'map',trail:[D.start]};render()});
const okState=s=>!s.trail||(s.trail[0]==D.start&&s.trail.every(t=>D.nodes[t]));
const home=()=>go({v:'map',trail:[D.start]});
function steps(id,seen=[]){const n=D.nodes[id];if(!n||n.type!='guide'||seen.includes(id))return[];return[...(n.pre?steps(n.pre,[...seen,id]):[]),...n.steps]}
// Rady zebrane ze wskazanych instrukcji: zmiana w instrukcji zmienia je też tutaj.
function collect(ids){const out=[],seen=new Set();for(const id of ids||[]){const n=D.nodes[id];if(!n)continue;for(const c of[...steps(id).map(x=>x.check),n.final])if(hasChk(c))for(const p of c.problems)if(p.fixes.length&&!seen.has(p.label)){seen.add(p.label);out.push(p)}}return out}
const hasChk=c=>!!(c&&c.question);
function open(id,trail){const n=D.nodes[id];if(!n)return toast('Ta ścieżka nie jest jeszcze gotowa. Dodaj ją w trybie edycji.');
 if(n.type=='choice')return go({v:'map',trail:[...trail,id]});
 if(n.type=='help')return collect(n.of).length?go({v:'go',trail:[...trail,id],i:0,ph:'prob',end:true}):toast('Nie ma tu jeszcze rad.');
 if(!steps(id).length)return toast('Ta instrukcja nie ma jeszcze kroków. Dodaj je w trybie edycji.');go({v:'go',trail:[...trail,id],i:0,ph:'step'})}

function top(...inner){const ed=['edit','node','set'].includes(S.v);return h('header',{},h('div',{class:'wrap'},h('div',{class:'bar'},
 S.v=='map'&&S.trail.length<2?h('b',{},'Sprzęt w domu'):btn('',()=>history.length>1?history.back():home(),'‹ Wstecz'),h('span',{class:'sp'}),
 !ed&&S.v!='map'&&btn('',home,'Początek'),
 ed?btn('',home,'Zakończ edycję'):S.v=='map'&&S.trail.length<2&&[btn('',()=>go({v:'set'}),h('i',{class:'dot '+(HA.st=='on'?'on':HA.st=='err'?'err':''),id:'hadot'}),'Połączenie'),btn('',()=>go({v:'edit'}),'Edytuj')]),inner))}
let lastKey='';
function render(keep){const y=scrollY,oldK=lastKey;const V={map:vMap,go:vGo,done:vDone,edit:vEdit,node:vNode,set:vSet}[S.v]||vMap;let out;
 try{out=V()}catch(e){console.error(e);S={v:'map',trail:[D.start]};out=vMap()}
 app.replaceChildren(...out);lastKey=JSON.stringify([S.v,S.id,S.i,S.ph,S.trail,S.x]);if(keep===true||oldK==lastKey)scrollTo(0,y);else scrollTo(0,0)}

/* ---------- mapa wyborów ---------- */
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e;if(S.v=='map')render(true)});addEventListener('appinstalled',()=>{inst=null;render(true)});
function vMap(){const id=S.trail[S.trail.length-1],n=D.nodes[id];
 return[top(h('div',{class:'map'},h('div',{class:'trail'},S.trail.slice(0,-1).map((t,k)=>{const nx=S.trail[k+1],o=(D.nodes[t].options||[]).find(o=>o.to==nx);return[btn('',()=>go({v:'map',trail:S.trail.slice(0,k+1)}),D.nodes[t].title+' ',h('b',{},o?o.label:'')),h('i')]})),h('div',{class:'now'},h('h1',{},n.title),n.text&&h('p',{class:'crumb'},n.text)))),
 h('main',{class:'wrap'},h('ul',{class:'branches'},n.options.map(o=>h('li',{},btn('opt',()=>open(o.to,S.trail),icon(o.icon),h('span',{},o.label))))),
  !n.options.length&&h('p',{class:'note'},'Tu nie ma jeszcze żadnych wyborów. Dodaj je w trybie edycji.'),
  inst&&h('div',{class:'install'},btn('b',async()=>{const p=inst;inst=null;await p.prompt();render(true)},'Zainstaluj aplikację na telefonie')))]}

/* ---------- instrukcja ---------- */
function shows(l){if(!l||!l.length)return null;const out=[];l.forEach((x,i)=>{if(!DEV[x.dev])return;if(out.length)out.push(h('span',{class:'or'},x.dev=='tv'?'a potem na ekranie':'lub'));const nm=(x.btns||[]).map(b=>btnName(x.dev,b));out.push(h('figure',{},drawDev(x.dev,x.btns,x.disp),h('figcaption',{},h('b',{},DEV[x.dev].name),nm.length>1?nm.map((t,j)=>(j+1)+'. '+t).join(', '):nm[0]||'')))});return h('div',{class:'show'+(l.length>1?' many':'')},out)}
function actBtns(list,after){const u=(list||[]).filter(usable);if(!u.length)return null;const m=h('div',{role:'status'});
 return[u.map(a=>{if(a.do=='vol'){const v=d=>()=>run(a,d).catch(e=>say(m,e.message,1));return h('div',{class:'vol'},btn('b ha',v(-1),'− Ciszej'),h('span',{},a.label),btn('b ha',v(1),'+ Głośniej'))}
  const b=btn('b ha',async()=>{const k=JSON.stringify(S);b.disabled=true;b.textContent='Wysyłam…';try{const r=await run(a);if(JSON.stringify(S)!=k)return;if(after)return after();else say(m,r?'Gotowe. Home Assistant potwierdza.':'Polecenie wysłane. Sprzęt może potrzebować kilku sekund.',0)}catch(e){say(m,'Nie udało się: '+e.message+' Zrób to pilotem.',1)}b.disabled=false;b.textContent=a.label},a.label);return b}),m]}
const say=(m,t,bad)=>m.replaceChildren(h('p',{class:'msg '+(bad?'bad':'ok')},t));
function vGo(){const id=S.trail[S.trail.length-1],n=D.nodes[id],help=n.type=='help',L=steps(id),i=Math.min(S.i,L.length-1),x=L[i],end=S.end,c=help?{question:'',problems:collect(n.of)}:end?n.final:x.check;
 const N=o=>go({...S,...o});
 const next=()=>{if(end)return go({v:'done',trail:S.trail});if(i+1<L.length)N({i:i+1,ph:'step'});else if(hasChk(n.final))N({end:true,ph:'ask'});else go({v:'done',trail:S.trail})};
 const head=top(h('div',{class:'crumb'},n.title+(end?'':` · krok ${i+1} z ${L.length}`)),h('div',{class:'prog'},L.map((_,k)=>h('i',{class:end||k<i?'d':k==i?'c':''}))));
 const M=(...c)=>[head,h('main',{class:'wrap'},c)];
 // Pytanie kontrolne jest widoczne od razu przy kroku; na ostatnim kroku bez własnego pytania zadajemy pytanie końcowe.
 const Q=(c,yes,fin)=>[h('p',{class:'qq'},c.question),h('div',{class:'two'},btn('b ok',yes,'Tak'),btn('b no',()=>N({...(fin?{end:true}:{}),...(c.problems.length==1?{ph:'fix',p:0,x:0}:{ph:'prob'})}),'Nie'))];
 if(S.ph=='step'){const last=i+1==L.length,own=hasChk(x.check),fin=!own&&last&&hasChk(n.final),A=actBtns(x.actions,own||fin?null:next);
  return M(h('p',{class:'txt'},x.text),x.note&&h('p',{class:'note'},x.note),A&&h('div',{class:'acts'},A),shows(x.show),
  h('div',{class:'ask'},own?Q(x.check,next):fin?Q(n.final,()=>go({v:'done',trail:S.trail}),true):btn(A?'b':'b p',next,A?'Zrobione pilotem, dalej':'Zrobione, dalej')))}
 if(S.ph=='ask')return M(h('div',{class:'ask',style:'position:static'},Q(c,next)));
 if(S.ph=='prob')return M(h('p',{class:'txt',style:'font-size:28px;margin-top:28px'},'Co się dzieje?'),h('div',{class:'acts'},c.problems.map((p,k)=>btn('b',()=>N({ph:'fix',p:k,x:0}),p.label)),!help&&btn('b q',()=>N({ph:'fix',p:-1,x:0}),'Coś innego')));
 const P=c.problems[S.p],F=P&&P.fixes[S.x];
 if(F)return M(h('span',{class:'tag'},`${P.label} · rada ${S.x+1} z ${P.fixes.length}`),h('p',{class:'txt',style:'margin-top:4px'},F.text),(F.actions||[]).length?h('div',{class:'acts'},actBtns(F.actions)):null,shows(F.show),h('div',{class:'ask'},h('p',{class:'qq'},'Czy to pomogło?'),h('div',{class:'two'},btn('b ok',next,'Pomogło'),btn('b no',()=>N({x:S.x+1}),'Nie pomogło'))));
 return M(h('p',{class:'txt',style:'font-size:28px;margin-top:28px'},P&&P.fixes.length?'To były wszystkie rady do tego problemu.':'Na ten problem nie ma jeszcze rady.'),h('p',{class:'note'},help?'Możesz wybrać inny problem albo przejść całą instrukcję od początku.':'Możesz przejść instrukcję od nowa albo pominąć ten krok i sprawdzić, czy reszta zadziała.'),
  h('div',{class:'acts'},!help&&btn('b p',()=>go({v:'go',trail:S.trail,i:0,ph:'step'}),'Zacznij instrukcję od nowa'),c.problems.length>1&&btn('b',()=>N({ph:'prob'}),'Wybierz inny problem'),!end&&btn('b',next,'Pomiń i idź dalej'),btn('b',()=>go({v:'map',trail:S.trail.slice(0,-1)}),'Wybierz coś innego')))}
function vDone(){const s=h('div',{class:'done'});const k=icon('other');k.firstChild.setAttribute('d','M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12.500l3 3 5.500-6');s.append(k,h('h1',{},'Gotowe'));
 return[top(h('div',{class:'crumb'},D.nodes[S.trail[S.trail.length-1]].title)),h('main',{class:'wrap'},s,h('div',{class:'acts'},btn('b p',home,'Wróć na początek')))]}

/* ---------- edycja ---------- */
const uid=()=>'s'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36);
const change=(f,msg)=>{const b=JSON.stringify(D);f();save();render(true);if(msg)toast(msg,()=>{D=JSON.parse(b);save();render(true)})};
const opened=new Set();
const det=(key,sum,...c)=>{const d=h('details',{open:opened.has(key),ontoggle:()=>d.open?opened.add(key):opened.delete(key)},h('summary',{},sum),h('div',{},c));return d};
const F=(l,e)=>h('label',{class:'f'},h('span',{},l),e);
const txt=(l,o,k,area)=>F(l,h(area?'textarea':'input',{value:o[k]||'',rows:area?2:null,oninput:e=>{o[k]=e.target.value;save()}}));
const sel=(l,v,opts,on)=>F(l,h('select',{onchange:e=>on(e.target.value)},opts.map(([a,b])=>h('option',{value:a,selected:a==v},b))));
const mv=(arr,i,del)=>h('div',{class:'row'},h('button',{class:'mini',disabled:!i,'aria-label':'W górę',onclick:()=>change(()=>arr.splice(i-1,0,arr.splice(i,1)[0]))},'↑'),h('button',{class:'mini',disabled:i==arr.length-1,'aria-label':'W dół',onclick:()=>change(()=>arr.splice(i+1,0,arr.splice(i,1)[0]))},'↓'),h('span',{class:'sp'}),btn('mini del',()=>change(()=>arr.splice(i,1),'Usunięto.'),del||'Usuń'));
const nodeOpts=(f)=>Object.entries(D.nodes).filter(([i,n])=>!f||f(i,n)).map(([i,n])=>[i,({choice:'Wybór: ',help:'Rady: '}[n.type]||'Instrukcja: ')+n.title]);
function vEdit(){const seen=new Set();const mark=id=>{const n=D.nodes[id];if(!n||seen.has(id))return;seen.add(id);(n.options||[]).forEach(o=>mark(o.to));if(n.pre)mark(n.pre)};mark(D.start);
 const T=(id,o,path)=>{const n=D.nodes[id];if(!n)return h('li',{},h('div',{class:'tn miss'},o?icon(o.icon):null,h('span',{},o?o.label:'?',h('small',{},'Brak ścieżki. Wybierz ją w edycji powyższego wyboru.'))));
  const loop=path.includes(id);return h('li',{},btn('tn',()=>go({v:'node',id}),icon(o?o.icon:'other'),h('span',{},o?o.label:n.title,h('small',{},n.type=='choice'?(o?'Wybór: '+n.title:'Pierwszy wybór'):n.type=='help'?'Zebrane rady: '+collect(n.of).length:`Instrukcja, kroki: ${n.steps.length}${n.pre&&D.nodes[n.pre]?' + '+D.nodes[n.pre].title:''}`))),
   !loop&&n.type=='choice'&&h('ul',{},n.options.map(q=>T(q.to,q,[...path,id]))))};
 const loose=Object.keys(D.nodes).filter(i=>!seen.has(i)),shared=[...new Set(Object.values(D.nodes).map(n=>n.pre).filter(p=>D.nodes[p]))];
 const li=i=>h('li',{},btn('tn',()=>go({v:'node',id:i}),icon('other'),h('span',{},D.nodes[i].title)));
 const file=h('input',{type:'file',accept:'.json,application/json',style:'display:none',onchange:async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!valid(d))throw 0;change(()=>{D=withRoles(d)},'Wczytano ścieżki z pliku.')}catch(x){toast('Ten plik nie zawiera poprawnych ścieżek.')}}});
 return[top(h('div',{class:'now'},h('h1',{},'Mapa ścieżek'),h('p',{class:'crumb'},'Dotknij elementu, żeby go zmienić. Zmiany zapisują się od razu w tym telefonie.'))),h('main',{class:'wrap ed'},
  h('ul',{class:'tree'},T(D.start,null,[])),
  shared.length&&h('section',{},h('h2',{},'Wspólne początki'),h('p',{class:'note'},'Kroki dołączane na początek kilku instrukcji. Zmieniasz je w jednym miejscu.'),h('ul',{class:'tree'},shared.map(li))),
  loose.length&&h('section',{},h('h2',{},'Nieprzypięte ścieżki'),h('ul',{class:'tree'},loose.map(li))),
  h('section',{class:'box'},h('h2',{},'Kopia i inne telefony'),h('p',{class:'note'},'Pobrany plik sciezki.json wgraj obok aplikacji, tam gdzie jest index.html, a inne telefony dostaną Twoje zmiany. Możesz go też wczytać ręcznie.'),
   h('div',{class:'row'},btn('b s',()=>{const a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(D,null,1)],{type:'application/json'})),download:'sciezki.json'});document.body.append(a);a.click();a.remove()},'Pobierz plik'),btn('b s',()=>file.click(),'Wczytaj plik'),file,
    btn('b s no',()=>{const b=JSON.stringify(D),w=edited;D=withRoles(clone(server));edited=false;LS.removeItem('sprzet.sciezki');render(true);toast('Przywrócono ścieżki z serwera.',()=>{D=JSON.parse(b);if(w)save();render(true)})},'Przywróć z serwera'))))]}
function eShow(arr,k){return det(k,`Grafiki (${arr.length})`,arr.map((x,i)=>h('div',{class:'box'},sel('Urządzenie',x.dev,Object.entries(DEV).map(([a,d])=>[a,d.name]),v=>change(()=>{x.dev=v;x.btns=[]})),
  h('div',{class:'f'},h('span',{},'Co podświetlić (kolejność = numeracja)'),h('div',{class:'chips'},DEV[x.dev]&&DEV[x.dev].b.filter(b=>b[1]).map(b=>h('button',{class:'chip'+(x.btns.includes(b[0])?' on':''),'aria-pressed':String(x.btns.includes(b[0])),onclick:()=>change(()=>{x.btns=x.btns.includes(b[0])?x.btns.filter(q=>q!=b[0]):[...x.btns,b[0]]})},b[1])))),h('div',{class:'show'},drawDev(x.dev,x.btns,x.disp)),(DEV[x.dev]||{}).screen&&txt('Napis na wyświetlaczu (opcjonalnie)',x,'disp'),mv(arr,i))),btn('b s',()=>change(()=>arr.push({dev:'lg',btns:[]})),'+ Dodaj grafikę'))}
function eActs(arr,k){return det(k,`Przyciski Home Assistant (${arr.length})`,!HA.ready()&&h('p',{class:'note'},'Połącz aplikację z Home Assistantem, żeby wybierać urządzenia z listy.'),arr.map((a,i)=>{const e=target(a),src=((HA.states[e]||{}).attributes||{}).source_list;
  const tg=[['','(wybierz)'],...Object.entries(D.roles).map(([r,x])=>['@'+r,x.name+(x.entity?'':' (niesparowane)')]),...entOpts()];if(a.target&&!tg.some(t=>t[0]==a.target))tg.push([a.target,a.target]);
  return h('div',{class:'box'},txt('Napis na przycisku',a,'label'),sel('Co ma zrobić',a.do,Object.entries(DO),v=>change(()=>{a.do=v})),sel('Urządzenie',a.target,tg,v=>change(()=>{a.target=v})),
  a.do=='source'&&(src?sel('Źródło / aplikacja',src.find(q=>norm(q)==norm(a.value))||'',[['',a.value?`${a.value} (nie ma na liście)`:'(wybierz)'],...src.map(q=>[q,q])],v=>{if(v)change(()=>{a.value=v})}):txt('Nazwa źródła lub aplikacji',a,'value')),a.do=='app'&&txt('Link aplikacji (np. plex://)',a,'value'),['on'].includes(a.do)&&sel('Potem wybudź też',a.wake||'',tg.filter(t=>!t[0]||t[0]=='@chromecast'||t[0].startsWith('remote.')).map(t=>t[0]?t:['','(nic)']),v=>change(()=>{if(v)a.wake=v;else delete a.wake})),mv(arr,i))}),btn('b s',()=>change(()=>arr.push({label:'Zrób to za mnie',do:'on',target:'',value:''})),'+ Dodaj przycisk'))}
const entOpts=dom=>Object.values(HA.states).filter(s=>dom?[].concat(dom).includes(s.entity_id.split('.')[0]):/^(media_player|scene|script|switch|light|button|input_button|input_boolean|remote|fan|cover|climate)\./.test(s.entity_id)).map(s=>[s.entity_id,((s.attributes||{}).friendly_name||s.entity_id)+' · '+s.entity_id]).sort((a,b)=>a[1].localeCompare(b[1],'pl'));
function eChk(o,key,k,title){const c=o[key];return det(k,title+(hasChk(c)?'':' (brak)'),!c?btn('b s',()=>change(()=>{o[key]={question:'Czy wszystko zadziałało?',problems:[{label:'Nie działa',fixes:[]}]}}),'+ Dodaj pytanie'):[txt('Pytanie (odpowiedź „Tak” prowadzi dalej)',c,'question',1),h('h3',{},'Gdy odpowiedź brzmi „Nie”'),
  c.problems.map((p,i)=>h('div',{class:'box'},txt('Co się dzieje',p,'label'),p.fixes.map((f,j)=>h('div',{class:'box'},txt(`Rada ${j+1}`,f,'text',1),eShow(f.show,k+i+'_'+j+'s'),eActs(f.actions,k+i+'_'+j+'a'),mv(p.fixes,j,'Usuń radę'))),btn('b s',()=>change(()=>p.fixes.push({text:'',show:[],actions:[]})),'+ Dodaj radę'),mv(c.problems,i,'Usuń problem'))),
  h('div',{class:'row'},btn('b s',()=>change(()=>c.problems.push({label:'Nowy problem',fixes:[]})),'+ Dodaj problem'),btn('b s no',()=>change(()=>{o[key]=null},'Usunięto pytanie.'),'Usuń pytanie'))])}
function vNode(){const id=S.id,n=D.nodes[id];if(!n)return vEdit();
 const body=n.type=='choice'?[h('h2',{},'Wybory'),n.options.map((o,i)=>h('div',{class:'box'},txt('Napis',o,'label'),
   h('div',{class:'f'},h('span',{},'Ikona'),h('div',{class:'chips'},Object.keys(ICON).map(k=>h('button',{class:'chip'+(o.icon==k?' on':''),'aria-label':ICON[k][0],title:ICON[k][0],onclick:()=>change(()=>{o.icon=k})},icon(k))))),
   sel('Dokąd prowadzi',D.nodes[o.to]?o.to:'',[['','(wybierz)'],...nodeOpts(i=>i!=id),['+choice','+ Nowy wybór'],['+guide','+ Nowa instrukcja'],['+help','+ Nowe rady']],v=>{if(v[0]=='+'){const nid=uid();change(()=>{D.nodes[nid]=v=='+choice'?{type:'choice',title:o.label,text:'',options:[]}:v=='+help'?{type:'help',title:o.label,of:[]}:{type:'guide',title:o.label,text:'',pre:'',steps:[],final:null};o.to=nid});go({v:'node',id:nid})}else change(()=>{o.to=v})}),
   D.nodes[o.to]&&btn('b s',()=>go({v:'node',id:o.to}),'Edytuj tę ścieżkę'),mv(n.options,i))),btn('b s',()=>change(()=>n.options.push({label:'Nowa opcja',icon:'other',to:''})),'+ Dodaj wybór')]
 :n.type=='help'?[h('div',{class:'f'},h('span',{},'Z których instrukcji zebrać rady'),h('div',{class:'chips'},Object.entries(D.nodes).filter(e=>e[1].type=='guide').map(([i,m])=>h('button',{class:'chip'+(n.of.includes(i)?' on':''),'aria-pressed':String(n.of.includes(i)),onclick:()=>change(()=>{n.of=n.of.includes(i)?n.of.filter(q=>q!=i):[...n.of,i]})},m.title)))),h('p',{class:'note'},'Treść rad zmieniasz w samych instrukcjach.')]
 :[sel('Najpierw wykonaj kroki z',n.pre||'',[['','(nic)'],...nodeOpts((i,m)=>i!=id&&m.type=='guide')],v=>change(()=>{n.pre=v})),h('h2',{},'Kroki'),
   n.steps.map((x,i)=>{const k=id+i;return h('div',{class:'box'},h('h3',{},'Krok '+(i+1)),txt('Treść',x,'text',1),txt('Dopisek (opcjonalnie)',x,'note',1),eShow(x.show,k+'s'),eActs(x.actions,k+'a'),eChk(x,'check',k+'c','Pytanie sprawdzające'),mv(n.steps,i,'Usuń krok'))}),
   btn('b s',()=>change(()=>n.steps.push({text:'',note:'',show:[],actions:[],check:null})),'+ Dodaj krok'),h('div',{class:'box'},eChk(n,'final',id+'final','Pytanie na koniec instrukcji'))];
 return[top(h('div',{class:'now'},h('h1',{},n.type=='help'?'Edycja rad':n.type=='choice'?'Edycja wyboru':'Edycja instrukcji'))),h('main',{class:'wrap ed'},txt(n.type=='choice'?'Pytanie':'Nazwa',n,'title'),n.type=='choice'&&txt('Opis (opcjonalnie)',n,'text',1),body,
  id!=D.start&&btn('b s no',()=>{const b=JSON.stringify(D);delete D.nodes[id];save();go({v:'edit'});toast('Usunięto ścieżkę.',()=>{D=JSON.parse(b);save();render()})},'Usuń całą ścieżkę'))]}
function vSet(){const c=HA.conf;const u=h('input',{value:c.url||(location.pathname.startsWith('/local/')?location.origin:''),placeholder:'https://…',inputmode:'url',autocomplete:'off',autocapitalize:'off'}),t=h('input',{type:'password',value:c.token,autocomplete:'off'});
 return[top(h('div',{class:'now'},h('h1',{},'Home Assistant'),h('p',{class:'crumb'},'Po połączeniu w instrukcjach pojawią się żółte przyciski, które robią krok za Ciebie. Bez połączenia aplikacja działa jako zwykła instrukcja.'))),h('main',{class:'wrap ed'},
  h('section',{class:'box'},F('Adres Home Assistanta',u),F('Długoterminowy token dostępu',t),h('p',{class:'note'},'Token utworzysz w Home Assistancie: Twój profil, zakładka Bezpieczeństwo, na samym dole. Zostaje tylko w tym telefonie i nie trafia do pobieranego pliku ze ścieżkami.'),
   btn('b p',()=>{HA.conf={url:u.value.trim(),token:t.value.trim()};LS.setItem('sprzet.ha',JSON.stringify(HA.conf));const w=HA.ws;HA.ws=null;if(w)w.close();if(!HA.conf.url||!HA.conf.token){HA.states={};HA.set('off');render(true);return toast('Podaj adres i token.')}HA.connect()},'Zapisz i połącz'),
   HA.st=='on'&&h('p',{class:'msg ok'},'Połączono.'),HA.st=='err'&&h('p',{class:'msg bad'},HA.err)),
  h('section',{class:'box'},h('h2',{},'Sparuj urządzenia'),!HA.ready()&&h('p',{class:'note'},'Lista pojawi się po połączeniu.'),HA.ready()&&Object.entries(D.roles).map(([key,r])=>{const l=entOpts(r.domain);return[sel(r.name,HA.states[r.entity]?r.entity:'',[['',r.entity?`Nie znaleziono: ${r.entity}`:'(nie paruj)'],...l],v=>{r.entity=v;pairs[key]=v;put('sprzet.role',pairs);render(true)})]})),h('p',{class:'note'},'Wersja aplikacji: '+WERSJA)) ]}

/* ---------- start ---------- */
if(history.state&&okState(history.state)&&history.state.v)S=history.state;else try{history.replaceState(clone(S),'')}catch(e){}
render();HA.connect();
fetch('./sciezki.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(!valid(d))return;const same=JSON.stringify(d)==JSON.stringify(server);server=d;if(!edited&&!same){D=withRoles(clone(d));if(!okState(S))S={v:'map',trail:[D.start]};render(true)}}).catch(()=>{});

/* ---------- aktualizacje ---------- */
const newer=(a,b)=>{a=String(a).split('.').map(Number);b=String(b).split('.').map(Number);for(let i=0;i<Math.max(a.length,b.length);i++){const x=(a[i]||0)-(b[i]||0);if(x)return x>0}return false};
let reg=null,later='',checking=false;
async function checkUpdate(){if(checking||!reg)return;checking=true;try{
  const r=await fetch('./wersja.json',{cache:'no-store'});if(!r.ok)return;const l=(await r.json()).filter(v=>newer(v.wersja,WERSJA)).sort((a,b)=>newer(a.wersja,b.wersja)?-1:1);
  if(l.length&&l[0].wersja!=later&&!document.getElementById('upd'))showUpdate(l)}catch(e){}finally{checking=false}}
function showUpdate(l){const close=()=>{later=l[0].wersja;dlg.close();dlg.remove()},m=h('div',{role:'status'});
 const go1=btn('b p',async()=>{go1.disabled=true;go1.textContent='Aktualizuję…';m.replaceChildren();try{await install();}catch(e){go1.disabled=false;go1.textContent='Aktualizuj';say(m,'Nie udało się pobrać nowej wersji. Sprawdź internet i spróbuj jeszcze raz.',1)}},'Aktualizuj');
 const dlg=h('dialog',{id:'upd','aria-label':'Dostępna aktualizacja',oncancel:e=>{e.preventDefault();if(!go1.disabled)close()}},h('h2',{},'Jest nowa wersja '+l[0].wersja),h('p',{class:'note'},'Masz wersję '+WERSJA+'. Co się zmieniło:'),
  h('div',{class:'chg'},l.map(v=>[l.length>1&&h('h3',{},'Wersja '+v.wersja),h('ul',{},v.zmiany.map(z=>h('li',{},z)))])),
  edited&&h('p',{class:'note'},'Twoje własne zmiany w ścieżkach zostaną. Nowe treści instrukcji zobaczysz dopiero po „Przywróć z serwera” w trybie edycji.'),m,h('div',{class:'acts'},go1,btn('b q',close,'Później')));
 document.body.append(dlg);dlg.showModal()}
async function install(){await reg.update();
 const w=reg.waiting||reg.installing;if(!w)throw Error('brak nowej wersji');
 if(w.state!='installed')await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('czas')),60000);w.addEventListener('statechange',()=>{if(w.state=='installed'||w.state=='activated'){clearTimeout(t);ok()}else if(w.state=='redundant'){clearTimeout(t);no(Error('pobieranie'))}})});
 LS.setItem('sprzet.aktualizacja',WERSJA);
 if(w.state=='activated')return location.reload();
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});w.postMessage('aktualizuj')}
{const o=LS.getItem('sprzet.aktualizacja');if(o){LS.removeItem('sprzet.aktualizacja');if(o!=WERSJA)toast('Zaktualizowano do wersji '+WERSJA+'.')}}
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{reg=r;checkUpdate()}).catch(()=>{});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});setInterval(()=>{if(!document.hidden)checkUpdate()},36e5)}
}
