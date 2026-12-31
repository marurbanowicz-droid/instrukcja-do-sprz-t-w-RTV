// Schematyczne rysunki urządzeń. b: [id, nazwa, kształt, x, y, szer., wys., napis]
const DEV={
lg:{name:'Pilot LG',w:405,h:1439,img:'lg',lens:260,b:[['power','Włącznik','c',124,142,62,62],['home','Home (podpis RECENT), krótko','r',95,700,84,84],['recents','Home (podpis RECENT), przytrzymaj','r',95,700,84,84],['input','Źródła (ikona wtyczki)','c',210,1031,68,68],['ok','Kółko / OK','c',207,826,130,130],['back','Back','r',100,971,78,48],['volup','Głośniej','c',109,506,74,74],['voldown','Ciszej','r',110,612,80,36],['mute','Wycisz','c',204,506,64,64],['ch','Kanał','r',297,558,76,160],['stb','STB (dekoder)','c',267,146,64,64]]},
box:{name:'Pilot dekodera',w:390,h:1128,img:'box',lens:230,b:[['box','Prawy górny: włącznik BOX','r',262,68,74,44],['tv','Lewy górny: włącznik TV','r',85,70,74,44],['input','Źródło','r',175,69,54,40],['ok','OK','r',187,442,88,62],['menu','Menu','r',183,319,80,34],['back','Back','r',193,568,80,34],['volup','Głośniej','r',111,645,52,46],['voldown','Ciszej','r',114,726,52,46],['mute','Wycisz','r',116,776,66,34],['ch','Kanał (CH)','r',284,676,68,136],['prog','Program TV','r',203,812,68,34]]},
salon:{name:'Pilot Bilresa („salon”)',w:412,h:597,img:'salon',b:[['main','Duży przycisk','c',199,197,300,300],['zone','Dolny przycisk (strefa)','c',206,482,130,130]],leds:[[174,394],[205,393],[237,392]]},
proj:{name:'Pilot Chromecasta',w:350,h:944,img:'proj',b:[['home','Home','c',123,484,90,90],['ok','Środek kółka: OK','c',177,176,96,96],['dpad','Kółko: kierunki','c',177,176,258,258],['back','Wstecz','c',117,370,90,90],['youtube','YouTube','c',130,598,90,90],['netflix','Netflix','c',266,587,90,90],['mute','Wycisz','c',260,476,90,90],['power','Włącznik','c',135,704,52,52],['input','Źródło','c',271,694,52,52]]},
marantz:{name:'Pilot Marantz',w:302,h:1296,img:'marantz',lens:200,b:[['power','Włącznik','c',227,95,42,42],['source','CBL/SAT','c',77,156,50,50],['media','MEDIA PLAYER','c',151,157,50,50],['bluray','Blu-ray','c',223,160,50,50],['game','GAME','c',77,220,48,48],['aux1','AUX1','c',151,221,48,48],['aux2','AUX2','c',223,223,48,48],['tvaudio','TV AUDIO','c',77,283,48,48],['cd','CD','c',151,285,48,48],['bt','Bluetooth','c',223,347,48,48],['volup','Głośniej','c',223,485,54,54],['voldown','Ciszej','c',223,550,54,54],['mute','Wycisz','c',151,550,42,42],['ok','ENTER','c',151,732,70,70],['prev','Poprzedni','c',80,912,46,46],['play','Odtwarzanie / pauza','c',151,911,46,46],['next','Następny','c',222,910,46,46]]},
cdr:{name:'Pilot odtwarzacza CD (SMSL)',w:328,h:1025,img:'cdr',lens:220,b:[['power','Włącznik','c',91,120,60,60],['eject','Wysuwanie płyty','r',95,513,62,54],['play','Odtwarzanie / pauza','c',166,247,62,62],['stop','Stop','c',166,409,58,58],['prev','Poprzedni','c',84,327,56,56],['next','Następny','c',248,327,56,56],['menu','Menu','c',166,327,116,116]]},
amp:{name:'Wzmacniacz Marantz Cinema 70s',w:1308,h:310,img:'amp',lens:190,b:[['power','Włącznik','c',105,139,46,46],['source','Lewe pokrętło: źródło','c',269,129,134,134],['vol','Prawa gałka: głośność','c',1034,128,134,134],['display','Wyświetlacz','c',652,121,140,140]],screen:[652,121,61]},
cd:{name:'Odtwarzacz CD (SMSL PL150)',w:864,h:184,img:'cd',lens:170,b:[['slot','Szczelina na płytę','r',334,46,520,18],['eject','Pierwszy od lewej: stop, przytrzymaj = wysuń','r',300,119,22,30],['power','Drugi od lewej: przytrzymaj = włącz / wyłącz','r',356,119,22,30],['play','Drugi od lewej: odtwarzanie / pauza','r',356,119,22,30],['display','Wyświetlacz','r',762,60,130,62]]},
cdback:{name:'Tył odtwarzacza CD',w:864,h:184,img:'cdback',lens:150,b:[['dc','Zasilanie (5V, kabel „12v”)','c',195,113,32,32],['coax','COAXIAL (kabel „coax”)','c',137,54,42,42]]},
phone:{name:'Telefon ze Spotify',w:124,h:240,body:'r18',phone:1,b:[['heos','Heos na liście urządzeń','r',62,126,100,24,'Heos'],['play','Odtwarzanie','c',62,178,30,30,'▶︎'],['devices','Ikona urządzeń','r',26,214,28,20,'▭♪']]},
tv:{name:'Ekran telewizora',w:240,h:146,body:'r6',tv:1,b:[['apps','Lista „Recents”','r',120,106,212,32,'']]}
};
function drawDev(id,btns,disp){const d=DEV[id];if(!d)return null;btns=btns||[];
 const NS='http://www.w3.org/2000/svg',E=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
 const v=E('svg',{viewBox:`-6 -6 ${d.w+12} ${d.h+12}`,role:'img','aria-label':d.name+(btns.length?': '+btns.map(b=>btnName(id,b)).join(', '):''),class:'dev '+(d.w>d.h?'wide':'tall')+(d.light?' light':'')});
 if(d.img)return drawPhoto(v,d,btns,E,disp);
 const r=+d.body.slice(1);v.append(E('rect',{x:0,y:0,width:d.w,height:d.h,rx:r,class:'body'}));
 if(d.screen){const[x,y,w,h,t]=d.screen;v.append(E('rect',{x,y,width:w,height:h,rx:3,class:'scr'}));if(t)v.append(E('text',{x:x+w/2,y:y+h/2,class:'scrt'},t))}
 if(d.phone){v.append(E('rect',{x:6,y:10,width:112,height:220,rx:10,class:'scr'}),E('rect',{x:34,y:26,width:56,height:56,rx:6,class:'art'}),E('text',{x:62,y:98,class:'scrt'},'Spotify'))}
 if(d.tv){v.append(E('rect',{x:7,y:7,width:226,height:132,rx:3,class:'scr'}));}
 for(const[bid,,k,x,y,w,h,t]of d.b){const i=btns.indexOf(bid),on=i>=0,g=E('g',{class:'btn'+(on?' on':'')});
  if(on)g.append(k=='c'?E('circle',{cx:x,cy:y,r:w/2+5,class:'ring'}):E('rect',{x:x-w/2-5,y:y-h/2-5,width:w+10,height:h+10,rx:9,class:'ring'}));
  g.append(k=='c'?E('circle',{cx:x,cy:y,r:w/2,class:'key'}):E('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:Math.min(5,h/2),class:'key'}));
  if(d.knobs&&w>40)g.append(E('line',{x1:x,y1:y-w/2+4,x2:x,y2:y-w/2+14,class:'tick'}));
  if(d.tv)['Disney+','Plex','Prime','Box'].forEach((n,j)=>{g.append(E('rect',{x:20+j*51,y:95,width:46,height:22,rx:3,class:'tile'}),E('text',{x:43+j*51,y:106.5,class:'tilet'},n))});
  if(t)g.append(E('text',{x,y:y+.5,class:'kt','font-size':t.length>4?7:t.length>2?8:t.length>1?9:11},t));
  if(on&&btns.length>1){const bx=x+w/2+3,by=y-h/2-3;g.append(E('circle',{cx:bx,cy:by,r:8.5,class:'num'}),E('text',{x:bx,y:by+.5,class:'numt'},i+1))}
  v.append(g)}
 if(d.zone){const z=btns.includes('zone');[44,60,76].forEach((x,i)=>v.append(E('circle',{cx:x,cy:124,r:3.6,class:'led'+(i==2&&z?' lit':'')})))}
 return v}
// Zdjęcie pilota z podświetleniem; u = grubość linii w jednostkach zdjęcia
function marks(g,d,btns,E,u){btns.forEach((id,i)=>{const b=d.b.find(q=>q[0]==id);if(!b)return;const[,,k,x,y,w,h]=b,p=u*1.5;
  for(const c of['halo','ring'])g.append(k=='c'?E('circle',{cx:x,cy:y,r:w/2+p,class:c,'stroke-width':c=='halo'?u*2.4:u*1.2}):E('rect',{x:x-w/2-p,y:y-h/2-p,width:w+2*p,height:h+2*p,rx:u*2.5,class:c,'stroke-width':c=='halo'?u*2.4:u*1.2}));
  if(btns.length>1){const a=w/2+p,bx=x+a*.72,by=y-Math.min(h/2+p,a)*.72;g.append(E('circle',{cx:bx,cy:by,r:u*3.2,class:'num'}),E('text',{x:bx,y:by,class:'numt',style:`font-size:${u*4}px`},i+1))}});
  if(d.leds&&btns.includes('zone'))g.append(E('circle',{cx:d.leds[2][0],cy:d.leds[2][1],r:u*1.6,class:'led lit'}))}
function drawPhoto(v,d,btns,E,disp){const wide=d.w>d.h,big=b=>wide&&Math.max(b[5],b[6])>d.w*.07;const img=()=>E('image',{href:'img/'+d.img+'.webp',width:d.w,height:d.h});v.setAttribute('viewBox',`0 0 ${d.w} ${d.h}`);v.classList.add('photo');if(d.h<d.w*1.6)v.classList.add('short');v.append(img());
 if(d.screen){const[x,y,r]=d.screen;v.append(E('circle',{cx:x,cy:y,r,fill:'#050708'}));const w=(disp||'').split(' - ');w.forEach((t,i)=>v.append(E('text',{x,y:y+(i-(w.length-1)/2)*26,class:'scrt',style:'font-size:'+Math.min(26,190/Math.max(t.length,1))+'px'},(i?'- ':'')+t)))}
 marks(v,d,btns,E,wide?d.w/170:d.h/105);
 const bs=btns.map(i=>d.b.find(q=>q[0]==i)).filter(b=>b&&!big(b));if(!d.lens||!bs.length)return v;
 const x0=Math.min(...bs.map(b=>b[3]-b[5]/2)),x1=Math.max(...bs.map(b=>b[3]+b[5]/2)),y0=Math.min(...bs.map(b=>b[4]-b[6]/2)),y1=Math.max(...bs.map(b=>b[4]+b[6]/2)),z=Math.max(d.lens,(x1-x0)*1.5,(y1-y0)*1.5);
 const l=E('svg',{viewBox:`${(x0+x1-z)/2} ${(y0+y1-z)/2} ${z} ${z}`,class:'lens','aria-hidden':'true'});l.append(img());marks(l,d,btns.filter(i=>bs.some(b=>b[0]==i)),E,z/62);
 const w=document.createElement('div');w.className='pair'+(wide?' col':'');w.append(v,l);return w}
function btnName(id,b){const x=DEV[id]&&DEV[id].b.find(q=>q[0]==b);return x?x[1]||x[7]||b:b}
