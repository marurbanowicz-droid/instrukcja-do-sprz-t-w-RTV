const s=(dev,...btns)=>({dev,btns}), sd=(disp,...btns)=>({dev:'amp',btns,disp});
const act=(label,run,target,value,wake)=>Object.assign({label,do:run,target,value:value||''},wake?{wake}:{});
const fix=(text,show,actions)=>({text,show:show||[],actions:actions||[]});
const prob=(label,...fixes)=>({label,fixes});
const chk=(question,...problems)=>({question,problems});
const st=(text,show,o)=>Object.assign({text,note:'',show:show||[],actions:[],check:null},o||{});
const guide=(title,steps,final,pre)=>({type:'guide',title,text:'',pre:pre||'',steps,final:final||null});
const choice=(title,...o)=>({type:'choice',title,text:'',options:o.map(([label,icon,to])=>({label,icon,to}))});
const RZ='rzutnik - media player', CD='CD-cblsat';
const ampOn=act('Włącz wzmacniacz','on','@wzmacniacz'), ampOff=act('Wyłącz wzmacniacz','off','@wzmacniacz'), vol=act('Głośność','vol','@wzmacniacz'), home=act('Wybudź Chromecasta (Home)','home','@chromecast');
const RELOAD=fix('Home Assistant czasem traci połączenie z kontem Tuya i sceny przestają działać. Przeładuj integrację Tuya, odczekaj około 30 sekund i spróbuj jeszcze raz.',[],[act('Przeładuj Tuya','reload','@rzutnik')]);
const ampDead=prob('Wzmacniacz się nie włącza',
 fix('Wciśnij włącznik bezpośrednio na wzmacniaczu, po lewej stronie.',[s('amp','power')],[ampOn]),
 fix('Sprawdź, czy wzmacniacz ma prąd: czy wtyczka jest w gniazdku i czy inteligentne gniazdko, jeśli jest, nie zostało wyłączone.'));
const loud=fix('Podgłośnij prawą gałką na wzmacniaczu lub pilotem Marantz (plus i minus na pilocie odtwarzacza CD działają tylko na słuchawki).',[s('amp','vol'),s('marantz','volup')],[vol]);
const isOn=fix('Sprawdź, czy wzmacniacz Marantz jest włączony (świeci się wyświetlacz).',[s('amp','power','display')],[ampOn]);
const rzSource=fix('Sprawdź wyświetlacz wzmacniacza. Powinno być na nim „'+RZ+'”. Jeśli jest coś innego, wciśnij MEDIA PLAYER na pilocie Marantz.',[sd(RZ,'display'),s('marantz','media')],[ampOn,act('Ustaw źródło rzutnika','source','@wzmacniacz',RZ)]);
const blue=prob('Ekran jest cały niebieski',
 fix('Jeśli wzmacniacz jest włączony i pokazuje „'+RZ+'”, to Chromecast śpi. Wybudź go przyciskiem Home na jego pilocie.',[s('proj','home')],[home]),
 rzSource,
 fix('Wyjmij wtyczkę Chromecasta z zasilania na 10 sekund, włóż ją i odczekaj minutę.'));
const wifi=fix('Sprawdź na telefonie, czy działa domowe Wi-Fi.',[s('phone')]);
const rzEnd=chk('Czy jest obraz i dźwięk?',blue,prob('Nie ma dźwięku z rzutnika',isOn,loud,rzSource),
 prob('Film na rzutniku się nie ładuje',fix('Wróć do ekranu głównego przyciskiem Home i otwórz aplikację jeszcze raz.',[s('proj','home')],[home]),wifi));
const rz=(title,step)=>guide(title,[step],rzEnd,'rzutnik-start');
const HOME='Kliknij krótko przycisk Home (z podpisem RECENT) i wybierz z listy ';
const tvEnd=chk('Czy jest obraz i dźwięk?',
 prob('Nie ma dźwięku z telewizora',fix('Podgłośnij pilotem LG i sprawdź, czy dźwięk nie jest wyciszony.',[s('lg','volup','mute')],[act('Głośność','vol','@telewizor')])),
 prob('Film na telewizorze się nie ładuje',fix(HOME+'tę samą aplikację jeszcze raz.',[s('lg','home')]),wifi,fix('Wyłącz telewizor, odczekaj 10 sekund i włącz go ponownie.',[s('lg','power')])));
const tvDead=(...first)=>prob('Telewizor się nie włącza',...first,
 fix('Sprawdź, czy telewizor ma prąd: czy wtyczka jest w gniazdku i czy inteligentne gniazdko, jeśli jest, nie zostało wyłączone.'),
 fix('Wymień baterie w pilocie.'));
const app=what=>prob('Nie ma aplikacji na liście telewizora',fix('Przewiń listę aplikacji do końca i poszukaj '+what+'.',[s('lg','home','ok')]));
const EJECT='Patrz na wyświetlacz odtwarzacza: pokaże, czy płyta się wysuwa, czy trwa odtwarzanie.';
const noEject=prob('Płyta nie chce się wysunąć',
 fix('Najpierw zatrzymaj odtwarzanie krótkim wciśnięciem pierwszego przycisku od lewej, a potem przytrzymaj ten sam przycisk. Obserwuj wyświetlacz.',[s('cd','eject','display')]),
 fix('Użyj przycisku wysuwania na pilocie.',[s('cdr','eject')]),
 fix('Wyłącz odtwarzacz przytrzymując drugi przycisk od lewej, włącz go tak samo i spróbuj jeszcze raz.',[s('cd','power')]));
module.exports={version:2,start:'start',
roles:{wzmacniacz:{name:'Wzmacniacz Marantz',domain:'media_player',entity:''},telewizor:{name:'Telewizor LG',domain:'media_player',entity:''},chromecast:{name:'Chromecast (Android TV Remote)',domain:'remote',entity:''},rzutnik:{name:'Scena „włącz rzutnik”',domain:'scene',entity:'scene.wlacz_rzutnik'},rzutnikoff:{name:'„wyłącz rzutnik” (scena lub skrypt)',domain:['scene','script'],entity:'scene.wylacz_rzutnik'}},
nodes:{
start:choice('Co chcesz robić?',['Obejrzeć film lub telewizję','film','film'],['Posłuchać muzyki','music','muzyka'],['Skończyłem, wyłącz sprzęt','power','koniec'],['Coś nie działa','help','pomoc']),
film:choice('Na czym chcesz oglądać?',['Na telewizorze','tv','tv'],['Na rzutniku','projector','rzutnik']),
tv:choice('Z czego chcesz oglądać?',['Disney+, Prime Video i inne serwisy','stream','tv-stream'],['Domowa biblioteka (Plex)','library','tv-plex'],['Kablówka / telewizja','cable','tv-kablowka']),
rzutnik:choice('Co chcesz oglądać na rzutniku?',['Serwis streamingowy','stream','rz-stream'],['Domowa biblioteka (Plex)','library','rz-plex'],['YouTube','play','rz-youtube']),
muzyka:choice('Z czego chcesz słuchać?',['Z płyty CD','cd','cd'],['Ze Spotify','phone','spotify'],['Przez rzutnik','projector','rz-muzyka']),
koniec:choice('Co chcesz wyłączyć?',['Rzutnik','projector','koniec-rzutnik'],['Telewizor','tv','koniec-tv'],['Płytę CD','cd','koniec-cd'],['Spotify','phone','koniec-spotify']),
pomoc:choice('Z czym jest problem?',['Rzutnik','projector','pomoc-rzutnik'],['Telewizor','tv','pomoc-tv'],['Kablówka','cable','pomoc-kablowka'],['Płyta CD','cd','pomoc-cd'],['Spotify','phone','pomoc-spotify']),
'tv-start':guide('Włączenie telewizora',[st('Weź pilota LG i włącz telewizor.',[s('lg','power')],{actions:[act('Włącz telewizor','on','@telewizor')],check:chk('Czy telewizor się włączył?',
 tvDead(fix('Wyceluj pilotem prosto w telewizor i wciśnij włącznik jeszcze raz.',[s('lg','power')]),fix('Spróbuj pilotem dekodera (z szarą ramką): lewy górny przycisk TV.',[s('box','tv')])))})]),
'tv-stream':guide('Serwisy na telewizorze',[
 st(HOME+'serwis, np. Disney+ lub Prime Video.',[s('lg','home')],{actions:[act('Otwórz Disney+','source','@telewizor','Disney+'),act('Otwórz Prime Video','source','@telewizor','Prime Video')],check:chk('Czy serwis się otworzył?',app('serwisu'))}),
 st('Wybierz film i włącz odtwarzanie.',[s('lg','ok')])],tvEnd,'tv-start'),
'tv-plex':guide('Plex na telewizorze',[
 st(HOME+'Plex.',[s('lg','home')],{actions:[act('Otwórz Plex','source','@telewizor','Plex')],check:chk('Czy widać domową bibliotekę?',app('Plexa'),
  prob('Plex działa, ale biblioteka jest pusta',fix('Zamknij Plex i otwórz go jeszcze raz.',[s('lg','home')]),fix('Sprawdź, czy komputer lub dysk, na którym jest biblioteka filmów, jest włączony.')))}),
 st('Wybierz film i włącz odtwarzanie.',[s('lg','ok')])],tvEnd,'tv-start'),
'tv-kablowka':guide('Kablówka',[
 st('Weź pilota od dekodera, z szarą ramką na środku. Lewym górnym przyciskiem TV włącz telewizor.',[s('box','tv')],{actions:[act('Włącz telewizor','on','@telewizor')],check:chk('Czy telewizor się włączył?',
  tvDead(fix('Wyceluj pilotem prosto w telewizor i wciśnij TV jeszcze raz.',[s('box','tv')]),fix('Włącz telewizor pilotem LG.',[s('lg','power')])))}),
 st('Prawym górnym przyciskiem BOX włącz dekoder.',[s('box','box')],{check:chk('Czy pojawił się obraz z kablówki?',prob('Nie ma obrazu z kablówki',
  fix('Wciśnij BOX jeszcze raz. Czasem nie łapie od razu.',[s('box','box')]),
  fix('Sprawdź źródło w telewizorze. Weź pilota LG, kliknij krótko Home (z podpisem RECENT) i wybierz z listy szarą ikonę „Set top box”.',[s('lg','home')],[act('Przełącz na Set top box','source','@telewizor','Set top box')]),
  fix('Sprawdź, czy dekoder ma prąd i czy świeci na nim dioda.'),
  fix('Wyjmij wtyczkę dekodera z gniazdka na 10 sekund, włóż ją i poczekaj, aż dekoder się uruchomi.')))}),
 st('Wybierz program.',[s('box','ch')])],chk('Czy jest obraz i dźwięk?',
  prob('Kablówka nie ma dźwięku',fix('Podgłośnij pilotem dekodera, a potem pilotem LG.',[s('box','volup'),s('lg','volup')],[act('Głośność','vol','@telewizor')])),
  prob('Jeden program nie ma obrazu',fix('Zmień program na inny. Jeśli tam jest obraz, problem dotyczy tylko tego jednego kanału.',[s('box','ch')])))),
'rzutnik-start':guide('Włączenie rzutnika',[
 st('Weź białego pilota Bilresa („salon”). Dolnym przyciskiem przełącz na prawą strefę, a potem raz kliknij duży przycisk.',[s('salon','zone','main')],{note:'Powinno zgasnąć światło, opuścić się ekran oraz włączyć się rzutnik i wzmacniacz.',actions:[act('Włącz rzutnik','on','@rzutnik','','@chromecast')],
 check:chk('Czy włączył się rzutnik i widać ekran Chromecasta?',blue,
  prob('Rzutnik w ogóle nie zareagował',fix('Sprawdź na pilocie Bilresa, czy świeci prawa kropka. Jeśli nie, przełącz strefę dolnym przyciskiem i kliknij raz duży przycisk.',[s('salon','zone','main')]),RELOAD,fix('Otwórz na telefonie aplikację Smart Life i uruchom w niej scenę „włącz rzutnik”.',[s('phone')])),
  prob('Włączyła się tylko część sprzętu',fix('Odczekaj około 30 sekund, bo rzutnik potrzebuje chwili na start. Nie klikaj od razu drugi raz: kolejne kliknięcie może wyłączyć to, co już działa.'),
   fix('Nie działa rzutnik? Sprawdź, czy ma prąd, i włącz go przyciskiem na obudowie.'),rzSource))})]),
'rz-stream':rz('Streaming na rzutniku',st('Wybierz serwis, a potem film.',[s('proj','dpad','ok')],{note:'Netflix ma na pilocie własny przycisk. Jeśli otwarta jest inna aplikacja, kliknij najpierw Home.'})),
'rz-plex':rz('Plex na rzutniku',st('Wybierz Plex, a potem film z domowej biblioteki.',[s('proj','dpad','ok')],{note:'Jeśli otwarta jest inna aplikacja, kliknij najpierw Home.',actions:[act('Otwórz Plex','app','@chromecast','plex://')]})),
'rz-youtube':rz('YouTube na rzutniku',st('Kliknij przycisk YouTube i wybierz film.',[s('proj','youtube')],{actions:[act('Otwórz YouTube','app','@chromecast','https://www.youtube.com')]})),
'rz-muzyka':rz('Muzyka przez rzutnik',st('Wybierz aplikację z muzyką i włącz odtwarzanie.',[s('proj','dpad','ok')],{note:'Jeśli otwarta jest inna aplikacja, kliknij najpierw Home.'})),
cd:guide('Płyta CD',[
 st('Wyjmij odtwarzacz CD z szuflady i postaw go na stabilnym podłożu.',[s('cd')],{note:'Nie stawiaj go na wzmacniaczu.'}),
 st('Podłącz z tyłu odtwarzacza kabel zasilania (opisany „12v”) i kabel sygnałowy (opisany „coax”).',[s('cdback','dc','coax')],{note:'Używaj tylko zasilacza 5 V od tego odtwarzacza.'}),
 st('Włącz wzmacniacz Marantz przyciskiem lub pilotem.',[s('amp','power'),s('marantz','power')],{actions:[ampOn],check:chk('Czy wyświetlacz wzmacniacza się świeci?',ampDead)}),
 st('Kręć lewym pokrętłem, aż na wyświetlaczu pojawi się „'+CD+'”, albo wciśnij CBL/SAT na pilocie.',[sd(CD,'source','display'),s('marantz','source')],{actions:[act('Ustaw '+CD,'source','@wzmacniacz',CD)]}),
 st('Odtwarzacz włącza się sam po podłączeniu prądu. Jeśli wyświetlacz jest ciemny, przytrzymaj drugi przycisk od lewej albo wciśnij włącznik na pilocie.',[s('cd','power'),s('cdr','power')],{check:chk('Czy wyświetlacz odtwarzacza się świeci?',prob('Odtwarzacz CD się nie włącza',
  fix('Sprawdź, czy kabel zasilania jest dociśnięty z tyłu odtwarzacza, a zasilacz tkwi w gniazdku.',[s('cdback','dc')]),
  fix('Przytrzymaj drugi przycisk od lewej na odtwarzaczu przez kilka sekund.',[s('cd','power')]),
  fix('Jeśli działa przycisk, a pilot nie, wymień baterie w pilocie.',[s('cdr','power')])))}),
 st('Sprawdź, czy w środku nie ma płyty: przytrzymaj pierwszy przycisk od lewej albo wciśnij przycisk wysuwania na pilocie.',[s('cd','eject','display'),s('cdr','eject')],{note:EJECT,check:chk('Czy odtwarzacz jest pusty?',noEject)}),
 st('Włóż płytę do szczeliny nadrukiem do góry.',[s('cd','slot')],{check:chk('Czy odtwarzacz wciągnął płytę?',prob('Odtwarzacz nie wciąga płyty',
  fix('Nie wciskaj płyty na siłę. Sprawdź, czy w środku nie ma już innej: przytrzymaj pierwszy przycisk od lewej i patrz na wyświetlacz.',[s('cd','eject','display')]),
  fix('Wyłącz odtwarzacz przytrzymując drugi przycisk od lewej, włącz go tak samo i spróbuj jeszcze raz.',[s('cd','power')])))}),
 st('Włącz odtwarzanie krótkim wciśnięciem drugiego przycisku od lewej lub pilotem.',[s('cd','play'),s('cdr','play')]),
 st('Skoryguj głośność prawą gałką na wzmacniaczu lub pilotem.',[sd(CD,'vol'),s('marantz','volup')],{actions:[vol]})],
 chk('Czy słychać muzykę?',
  prob('Płyta się kręci, ale nie ma dźwięku',fix('Sprawdź, czy na wyświetlaczu wzmacniacza jest „'+CD+'”. Jeśli nie, wciśnij CBL/SAT na pilocie.',[sd(CD,'display'),s('marantz','source')],[act('Ustaw '+CD,'source','@wzmacniacz',CD)]),loud,fix('Dociśnij kabel „coax” z tyłu odtwarzacza i z tyłu wzmacniacza.',[s('cdback','coax')])),
  prob('Płyta się nie odtwarza',fix('Wyjmij płytę, sprawdź, czy nie jest porysowana lub brudna, i włóż ją nadrukiem do góry.',[s('cd','eject','display')]),fix('Spróbuj innej płyty. Jeśli działa, problem jest z tą pierwszą.',[s('cd','slot')])))),
spotify:guide('Spotify',[
 st('Włącz wzmacniacz Marantz przyciskiem lub pilotem.',[s('amp','power'),s('marantz','power')],{actions:[ampOn],check:chk('Czy wyświetlacz wzmacniacza się świeci?',ampDead)}),
 st('Otwórz Spotify na telefonie.',[s('phone')]),
 st('W lewym dolnym rogu kliknij ikonę urządzeń.',[s('phone','devices')]),
 st('Wybierz „Heos”.',[s('phone','heos')],{check:chk('Czy „Heos” jest na liście i dał się wybrać?',prob('Nie ma „Heos” na liście',
  fix('Sprawdź, czy telefon jest połączony z domowym Wi-Fi, a nie z internetem komórkowym.',[s('phone')]),isOn,
  fix('Zamknij Spotify całkowicie, otwórz ponownie i jeszcze raz kliknij ikonę urządzeń.',[s('phone','devices')])))}),
 st('Kliknij odtwarzanie na telefonie.',[s('phone','play')],{note:'Pilotem wzmacniacza możesz też zatrzymać odtwarzanie i przewijać utwory.'})],
 chk('Czy słychać muzykę?',prob('Muzyka gra z telefonu albo ucichła',fix('Wybierz „Heos” jeszcze raz. Czasem trzeba to zrobić ponownie.',[s('phone','devices','heos')])),prob('Spotify gra, ale nie ma dźwięku',isOn,loud),
  prob('Przyciski głośności w telefonie nie działają',fix('To się zdarza po pewnym czasie. Zmień głośność pilotem Marantz lub prawą gałką na wzmacniaczu.',[s('marantz','volup'),s('amp','vol')],[vol])))),
'koniec-rzutnik':guide('Wyłączenie rzutnika',[st('Na białym pilocie Bilresa przełącz dolnym przyciskiem na trzecią (prawą) strefę, a potem długo przytrzymaj duży przycisk.',[s('salon','zone','main')],{note:'Powinien wyłączyć się rzutnik i wzmacniacz, podnieść się ekran i zapalić światło.',actions:[act('Wyłącz rzutnik','on','@rzutnikoff')]})],
 chk('Czy rzutnik i wzmacniacz zgasły, ekran się podniósł, a światło się zapaliło?',
  prob('Rzutnik nie chce się wyłączyć',fix('Sprawdź, czy świeci prawa kropka, i przytrzymaj duży przycisk dłużej.',[s('salon','zone','main')]),RELOAD,fix('Otwórz na telefonie aplikację Smart Life i uruchom w niej scenę „wyłącz rzutnik”.',[s('phone')])),
  prob('Wyłączyła się tylko część sprzętu',fix('Odczekaj około 30 sekund. Rzutnik i ekran potrzebują chwili.'),fix('Działa jeszcze wzmacniacz? Wyłącz go przyciskiem lub pilotem.',[s('amp','power'),s('marantz','power')],[ampOff]),fix('Działa jeszcze rzutnik? Wyłącz go przyciskiem na obudowie.'),fix('Nie zapaliło się światło? Włącz je ręcznie.')))),
'koniec-tv':guide('Wyłączenie telewizora',[
 st('Wyłącz telewizor pilotem LG.',[s('lg','power')],{actions:[act('Wyłącz telewizor','off','@telewizor')],check:chk('Czy telewizor zgasł?',prob('Telewizor nie chce się wyłączyć',fix('Wyceluj pilotem prosto w telewizor i wciśnij włącznik jeszcze raz.',[s('lg','power')]),fix('Spróbuj pilotem dekodera: lewy górny przycisk TV.',[s('box','tv')])))}),
 st('Jeśli oglądałeś kablówkę, wyłącz też dekoder przyciskiem BOX.',[s('box','box')])]),
'koniec-cd':guide('Koniec słuchania CD',[
 st('Przytrzymaj pierwszy przycisk od lewej albo wciśnij przycisk wysuwania na pilocie i wyjmij płytę.',[s('cd','eject','display'),s('cdr','eject')],{note:EJECT,check:chk('Czy płyta jest wyjęta?',noEject)}),
 st('Wyłącz odtwarzacz: przytrzymaj drugi przycisk od lewej albo wciśnij włącznik na pilocie.',[s('cd','power'),s('cdr','power')]),
 st('Wyłącz wzmacniacz.',[s('amp','power'),s('marantz','power')],{actions:[ampOff]}),
 st('Odłącz z tyłu kabel zasilania i kabel „coax”, a odtwarzacz schowaj do szuflady.',[s('cdback','dc','coax')])]),
'koniec-spotify':guide('Koniec słuchania Spotify',[st('Zatrzymaj muzykę na telefonie.',[s('phone','play')]),st('Wyłącz wzmacniacz.',[s('amp','power'),s('marantz','power')],{actions:[ampOff]})]),
'pomoc-rzutnik':{type:'help',title:'Rzutnik nie działa',of:['rz-stream','koniec-rzutnik']},
'pomoc-tv':{type:'help',title:'Telewizor nie działa',of:['tv-stream','tv-plex','koniec-tv']},
'pomoc-kablowka':{type:'help',title:'Kablówka nie działa',of:['tv-kablowka']},
'pomoc-cd':{type:'help',title:'Płyta CD nie działa',of:['cd']},
'pomoc-spotify':{type:'help',title:'Spotify nie działa',of:['spotify']}
}};
