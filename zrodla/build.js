const fs=require('fs'),R=f=>fs.readFileSync('src/'+f,'utf8'),d=require('./src/data.js'),o='../';fs.mkdirSync(o,{recursive:true});
// walidacja odwołań
const src=R('devices.js')+R('icons.js')+';return{DEV,ICON}',{DEV,ICON}=new Function(src)();
const S=l=>l.forEach(x=>{if(!DEV[x.dev])throw x.dev;x.btns.forEach(b=>{if(!DEV[x.dev].b.some(q=>q[0]==b))throw x.dev+'.'+b})});
const C=c=>c&&c.problems.forEach(p=>{if(!p.fixes.length)throw p.label;p.fixes.forEach(f=>S(f.show))});
for(const[i,n]of Object.entries(d.nodes)){(n.of||[]).forEach(q=>{if(!d.nodes[q])throw q});(n.options||[]).forEach(q=>{if(!d.nodes[q.to]||!ICON[q.icon])throw i+q.to});if(n.pre&&!d.nodes[n.pre])throw n.pre;(n.steps||[]).forEach(s=>{S(s.show);C(s.check)});C(n.final)}
const W=JSON.parse(R('wersje.json')),V=W[0].wersja;
const js=JSON.stringify(d).replace(/</g,'\\u003c');
fs.writeFileSync(o+'index.html',`<!DOCTYPE html>
<html lang="pl"><head><meta charset="utf-8"><title>Sprzęt w domu</title>
<meta name="claude:search" content="Interaktywna instrukcja domowego sprzętu audio i wideo. Wybierasz film lub muzykę na mapie wyborów, a aplikacja prowadzi krok po kroku z rysunkami pilotów, pytaniami kontrolnymi i radami, gdy coś nie działa. Ma tryb edycji ścieżek.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0f4c5c">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png">
<style>
${R('app.css')}</style></head><body><div id="app"></div><div id="toast" role="status"></div>
<script>const WERSJA=${JSON.stringify(V)},DEFAULT=${js};</script>
<script>
${R('devices.js')}${R('icons.js')}</script>
<script>
${R('app.js')}</script></body></html>`);
fs.rmSync(o+'sciezki.json',{force:true});fs.writeFileSync(o+'wersja.json',JSON.stringify(W,null,1));fs.writeFileSync(o+'sw.js',R('sw.js').replace('__WERSJA__',V));
fs.writeFileSync(o+'manifest.webmanifest',JSON.stringify({name:'Sprzęt w domu',short_name:'Sprzęt',lang:'pl',id:'./',start_url:'./index.html',scope:'./',display:'standalone',background_color:'#0f4c5c',theme_color:'#0f4c5c',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1));
