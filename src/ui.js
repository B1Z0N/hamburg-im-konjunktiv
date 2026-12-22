import {t,locale,setLanguage,localize} from './i18n.js'
import {studyCopy,sceneCopy} from './content.js'
import {lightEditor} from './light-editor.js'
import {stations} from './cable-layout.js'
import {panoramas} from './panoramas.js'
import {readPostcard} from './postcard.js'
import {provider,geodata} from './credits.js'
import {capture,entries,restore,describe} from './views.js'
import {stops,cityScenes} from '../guide/stops.js'
import {picture,comparison,bindComparison} from './illustrations.js'
import {Menu,House,LayoutGrid,Compass,Bookmark,Camera,Trash2,CarFront,TrainFront,Pause,Play,createElement,ChevronsLeftRight,ChevronLeft,ChevronRight,Layers,Maximize,Minimize,Sun,Moon,Sunset,Plus,Minus,Info,CircleHelp,Footprints,Plane,Rotate3d,Ship,Eye,CableCar,ArrowUpRight,X,ArrowRight,Map as MapIcon,MapPin,Move,Building2,Languages} from 'lucide'
import {installChart,nearestStudy} from './cartography.js'
import {searchStudies} from './search.js'
import {studies,numberOf as num,collectionIds,collectionGroups,collectionGroupOf,collectionCodeOf,methodOf,methods} from './catalog.js'
import {tracks,presets,toggleSet,together,include,alternatives,googleMapsUrl} from './model.js'

const icons={menu:Menu,grid:LayoutGrid,compass:Compass,home:House,save:Bookmark,camera:Camera,delete:Trash2,car:CarFront,train:TrainFront,play:Play,pause:Pause,drag:ChevronsLeftRight,prev:ChevronLeft,next:ChevronRight,layers:Layers,help:CircleHelp,full:Maximize,small:Minimize,sun:Sun,moon:Moon,sunset:Sunset,plus:Plus,minus:Minus,info:Info,fly:Plane,walk:Footprints,orbit:Rotate3d,shore:Ship,eye:Eye,cable:CableCar,link:ArrowUpRight,x:X,go:ArrowRight,map:MapIcon,pin:MapPin,move:Move,building:Building2,language:Languages}
export const $=id=>document.getElementById(id)
function icon(name,size=19){
  const node=createElement(icons[name])
  node.setAttribute('width',size);node.setAttribute('height',size);node.setAttribute('stroke-width',1.8);node.setAttribute('aria-hidden','true')
  return node.outerHTML
}
const ids=collectionIds
const source=([name,url])=>`<a class="source" href="${url}" target="_blank" rel="noopener noreferrer">${t(name)}${icon('link',16)}</a>`
const panel=$('panel'),sheet=$('sheet')
export function setupUI(state,viewer){
  document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
  $('catalog').setAttribute('aria-label','Projekte')
  let saved
  const daytimes=['Tag','Abend','Nacht']
  $('light').innerHTML=daytimes.map((label,i)=>`<button data-time="${i}">${icon(['sun','sunset','moon'][i],17)}${label}</button>`).join('')
  let timer=0,controlsId=0,sceneStory=null
  function applyLanguage(){
    document.documentElement.lang=locale()
    document.title=t('Hamburg im Konjunktiv · Ein begehbarer Stadtatlas','Hamburg im Konjunktiv · Explore the city')
    for(const selector of ['header','#options','#dock','#divider','#keyhint','#scene','#tour','#light','#languages','#credits','#stick','#loading']) {
      const element=document.querySelector(selector)
      if(element)localize(element)
    }
    for(const button of $('languages').children)button.setAttribute('aria-pressed',String(button.dataset.language===locale()))
    controlsId=0
  }
  applyLanguage()
  $('languages').onclick=e=>{
    const button=e.target.closest('[data-language]')
    if(!button)return
    setLanguage(button.dataset.language)
    applyLanguage()
    update()
  }
  function dismiss(){
    clearTimeout(timer)
    $('message').classList.remove('show')
  }
  function notify(message){
    clearTimeout(timer)
    $('message').textContent=t(message)
    $('message').classList.add('show')
    timer=setTimeout(()=>$('message').classList.remove('show'),2750)
  }
  function mapSVG(){
    return `<svg viewBox="-3520 -2990 4910 3550" xmlns="http://www.w3.org/2000/svg">
      <path d="${viewer.map.shore}" fill="#f3efe3" fill-rule="evenodd"/>
      <g fill="none" stroke="#b53f29" stroke-linecap="round" stroke-width="19" stroke-linejoin="round">
        <path data-route="27" d="M-5924 1496Q-5670 1908 -5452 1412Q-5317 1120 -5016 1185L-4510 1280L-3100 1772Q-2753 1935 -2701 1678"/>
        <path data-route="37" d="M-3807 -1431L-3662 -1466L-3653 -1428L-3798 -1393ZM-3744 -1406L-3738 -1386L-3703 -1394L-3707 -1414"/>
        <path data-route="16" d="M-3773 -1465L-3465 -1525L-3452 -1464L-3761 -1406Z"/>
        <path data-route="19" d="M-6220 -1141L-5855 -1144L-5550 -1195M-6190 -979L-5655 -979M-6091 -979L-6091 -1142M-5749 -979L-5749 -1161"/>
        <path data-route="8" d="M-658 -2577L-628 -2606L-597 -2577L-628 -2546Z"/>
        <path data-route="9" d="M-550 -1597L-447 -1616L-488 -1565Z"/>
        <path data-route="12" d="M-1682 -976L-1673 -882M-1634 -892Q-1476 -1038 -1419 -935Q-1354 -903 -1301 -946L-1184 -957 M-1402 -989L-1185 -1012"/>
        <path data-route="39" d="M265 -1735L314 -1760L406 -1571L356 -1546ZM306 -1649L357 -1674"/>
        <path data-route="2" d="M276 -1712L325 -1736L406 -1571L356 -1546ZM297 -1669L346 -1694M332 -1598L381 -1622"/>
        <path data-route="7" d="M-454 -2205L-407 -2228L-394 -2179L-443 -2166Z"/>
        <path data-route="10" d="M-5653 -2076L-5593 -2128L-5578 -2128L-5573 -2084L-5613 -2054L-5644 -2046Z"/>
        <path data-route="17" d="M-5442 -2227L-5154 -2227L-5154 -2047L-5442 -2047Z"/>
        <path data-route="21" d="M470 -472L914 -301L876 -211L435 -380ZM606 -644L816 -563L781 -473L571 -555Z"/>
        <path data-route="3" d="M1320 -566L1393 -764M1191 -742L1298 -769L1345 -757L1299 -599ZM1424 -726L1468 -711L1359 -573"/>
        <path data-route="18" d="M9158 4372L9242 3895L10755 4159L10672 4636ZM9915 4504L9998 4027"/>
        <path data-route="26" d="M-106442 -43135L-106464 -46435L-105628 -48481L-104286 -49009L-105298 -47733L-104924 -46721L-104924 -45775L-104374 -45775L-104374 -48085L-104198 -48217L-104264 -47271L-102812 -46435L-102812 -43135ZM-106442 -43135Q-106400 -42117 -103560 -40133L-100220 -39747Q-97232 -39770 -96523 -38429L-95156 -34445M-102812 -43135L-100700 -42629"/>
        <path data-route="32" d="M-18400 -3427L-18400 -2478M-18400 -2388L-18400 -1205"/>
        <path data-route="36" d="M-1875 -1148L-1848 -1148L-1850 -1128L-1875 -1125Z"/>
        <path data-route="1" d="M651 -512L780 -455L752 -359L628 -409Z M972 -300L1036 -273M930 -187L985 -152 M1131 -59L1168 -21"/>
        <path data-route="4" d="M-260 -831L20 -189"/><path data-route="5" d="M-799 -704L-742 -730"/>
        <path data-route="6" d="M-2168 -1446L-2108 -1451L-2050 -1291L-2151 -1279ZM-2112 -1498L-2026 -1472L-2048 -1424L-2086 -1433Z"/>
        <path data-route="11" d="M-1844 -965L-1735 -975L-1729 -890Z"/>
        <path data-route="13" d="M-3220 -1815L-2925 -1868"/>
        <path data-route="14" d="M-949 -1854L-880 -1885L-885 -1794L-944 -1799Z"/>
        <path data-route="15" d="M-377 -1917L-385 -1810L-406 -1731"/>
        <path data-route="20" d="M-646 -1843L-602 -1846L-597 -1768L-642 -1766Z"/>
        <ellipse data-route="22" cx="-615" cy="-5" rx="137" ry="157" transform="rotate(-16 -615 -5)"/>
        <path data-route="23" d="M-433 -279L160 -139L633 93L447 343Z"/>
        <path data-route="24" d="M-1157 -2751L-1510 -2826Q-1865 -2794 -2108 -2532L-2283 -2296L-2498 -1905L-2673 -1908"/>
        <path data-route="25" d="M-2040 -1440L-2040 -282"/>
        <path data-route="28" d="M-971 -2571L-1088 -2308L-1269 -2389L-1152 -2652Z"/>
        <path data-route="29" d="M-258 -2132L-258 -1935Q-275 -1630 -108 -1570L326 -1339L653 -1196L930 -1060L1520 -684"/>
        <path data-route="30" d="M-379 -2123L-656 -2056L-868 -2001L-1010 -1991L-1108 -2104L-1115 -2143L-1464 -2484"/>
        <path data-route="31" d="M${stations[0].join(" ")}L${stations[1].join(" ")}"/>
      </g>
      <g font-size="94" fill="#192d34" font-weight="700">
        <text x="9490" y="4060">Oberbillwerder</text><text x="9660" y="5270">Neuallermöhe</text>
        <text x="-18370" y="-3650">Tinsdal</text><text x="-18090" y="-2265">Neßsand</text>
        <text x="-100590" y="-42700" font-size="238">Neuwerk</text><text x="-104320" y="-47900" font-size="238">Scharhörn</text>
        <text x="-5340" y="-1600">Altona</text><text x="-5930" y="-2670">Ottensen</text><text x="-2940" y="-2070">St. Pauli</text><text x="-1730" y="-1500">Altstadt</text>
        <text x="-760" y="-1070">HafenCity</text><text x="-2830" y="-282">Steinwerder</text>
        <text x="-725" y="106">Kleiner Grasbrook</text>
        <text x="-1740" y="-550" font-size="77" fill="#385e73" letter-spacing="9">Norderelbe</text></g>
      <g class="position"><path d="M0 0 L-250 -470 Q0 -600 250 -470Z" fill="#c34430" opacity=".16"/>
        <path d="M0 -111L76 78L0 48L-76 78Z" fill="#d94b32" stroke="#fff9ed" stroke-width="22"/></g>
    </svg>`
  }

  function updateRoute(){
    const track=state.track
    $('tour').hidden=!track
    if(!track)return
    const route=tracks[track.id]
    const button=$('play')
    if(button.dataset.playing!==String(track.playing)||button.dataset.language!==locale()){
      button.dataset.playing=String(track.playing);button.dataset.language=locale()
      button.innerHTML=icon(track.playing?'pause':'play',16)
      button.title=t(track.playing?'Anhalten':'Los geht’s')
      button.setAttribute('aria-label',t(track.playing?'Tour anhalten':'Tour abspielen'))
    }
    if($('routeTitle').textContent!==t(route.title)){
      $('routeTitle').textContent=t(route.title)
      $('distance').max=route.length
    }
    const label=Math.round(track.distance)+' m'
    if($('meters').textContent!==label){
      $('meters').textContent=label
      $('distance').setAttribute('aria-valuetext',label)
    }
    if(!$('distance').matches(':active'))$('distance').value=track.distance
  }
  $('play').onclick=()=>{
    const track=state.track
    if(!track)return
    if(track.distance>=tracks[track.id].length)viewer.nav.changeTrack(0)
    track.playing=!track.playing
    updateRoute()
  }
  $('distance').oninput=e=>{
    if(!state.track)return
    state.track.playing=false
    viewer.nav.changeTrack(Number(e.target.value))
    updateRoute()
  }
  function mapUpdate(){
    updateRoute()
    const {x,z}=viewer.camera.position
    const a=viewer.nav.bearing*180/Math.PI
    document.querySelectorAll('.position').forEach(p=>p.setAttribute('transform',`translate(${x} ${z}) rotate(${a})`))
  }
  const pressed=(el,v)=>el.setAttribute('aria-pressed',String(v))
  function update(){
    $('viewer').dataset.camera=viewer.nav.mode
    if(sceneStory&&(sceneStory.view.id!==state.id||state.view!==-1))sceneStory=null
    const id=state.id,project=studies[id]
    const copy=sceneStory?sceneCopy(sceneStory.key):studyCopy(id)
    $('title').textContent=copy.name
    $('context').classList.toggle('long',copy.name.length>15)
    $('kicker').textContent=copy.place
    const count=`${ids.indexOf(id)+1} / ${ids.length}`
    $('byline').textContent=(sceneStory?studyCopy(id).name+' · ':'')+project.year+' · '+count
    $('variants').hidden=!project.variants&&!alternatives[id]&&id!==32&&id!==13
    $('variants').setAttribute('aria-label',id===32?'Stellung der Sperrtore':id===13?'Lichtfeld auf dem Spielbudenplatz':'Entwurfsvarianten')
    if(id===13){
      $('variants').innerHTML=`<button data-wave aria-pressed="${!state.lettering&&state.active.has(13)}">Lichtwelle</button><button data-letter aria-pressed="${!!state.lettering&&state.active.has(13)}">Text schreiben</button>`
    }
    if(id===32){
      $('variants').innerHTML=['Tore offen','Tore geschlossen'].map((text,k)=>'<button data-gate="'+k+'" aria-pressed="'+(!!k===state.shut&&state.active.has(32))+'">'+text+'</button>').join('')
    }
    if(project.variants){
      $('variants').innerHTML=project.variants.map((v,i)=>'<button data-variant="'+i+'" aria-pressed="'+(i===state.variant)+'" title="'+v+'">'+(i+1)+t('. Preis',['st prize','nd prize','rd prize'][i]||'th prize')+'</button>').join('')
    }
    if(alternatives[id]){
      $('variants').innerHTML=[id,alternatives[id]].sort((a,b)=>num(a).localeCompare(num(b))).map(n=>'<button data-site="'+n+'" aria-pressed="'+(n===id)+'">'+({1:'Chicago Square',2:'Wohnhöfe 2011',39:'Kanal 1998',21:'Messe',22:'Olympia',23:'Universität',37:'Fischmarkt',16:'Tchibo-Plan'})[n]+'</button>').join('')
    }
    localize($('variants'))
    for(const b of $('variants').querySelectorAll('button[aria-pressed=true]:not([data-letter])'))b.disabled=state.active.has(id)
    $('info').setAttribute('aria-label',t('Informationen zu ','About ')+$('title').textContent)
    updateRatio()
    $('mode').innerHTML=icon(viewer.nav.mode==='fly'?'walk':'fly')+t(viewer.nav.mode==='fly'?'Auf den Boden wechseln':'Frei fliegen')
    for(const b of $('light').children){
      b.disabled=+b.dataset.time===state.time
      pressed(b,b.disabled)
    }
    $('time-menu').innerHTML=icon(['sun','sunset','moon'][state.time],22)
    if(controlsId!==id){
      const names=['orbit','shore',id===31?'cable':id===24||id===25||id===27?'car':id===29||id===30?'train':[4,8,13,18,19,32,37,39].includes(id)?'walk':id===26?'shore':'building','eye']
      $('views').innerHTML=presets[id].map(([label],i)=>`<button data-index="${i}" ${i===2&&tracks[id]?'data-tour':''} title="${t(label)} (${i+1})">${icon(names[i],18)}${t(label)}</button>`).join('')
      controlsId=id
    }
    for(const b of $('views').children)pressed(b,+b.dataset.index===state.view)
    document.querySelectorAll('[data-route]').forEach(el=>{
      el.setAttribute('opacity',state.active.has(+el.dataset.route)?1:.38)
      el.setAttribute('stroke-dasharray',state.active.has(+el.dataset.route)?'none':'26 35')
    })
    for(const marker of sheet.querySelectorAll('[data-pin]')){
      marker.classList.toggle('on',state.active.has(Number(marker.dataset.pin)))
    }
    mapUpdate()
  }
  let comparisonFrame=0,lastSplit=.5,comparisonTarget=null
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
  function stopComparison(){
    cancelAnimationFrame(comparisonFrame)
    comparisonFrame=0;comparisonTarget=null
  }
  function active(set,fromComparison=false){
    if(!fromComparison)stopComparison()
    if(set.has(alternatives[state.id])){
      state.id=alternatives[state.id];state.view=-1;viewer.focus()
    }
    if(set.size)state.selection=new Set(set)
    else state.split=false
    state.active=set;viewer.sync();viewer.nav.changeWorld();update()
  }
  function currentRatio(){
    return state.split?state.ratio:state.active.size?0:1
  }
  function setRatio(value){
    const ratio=Math.max(0,Math.min(1,value))
    state.ratio=ratio
    state.split=ratio>0&&ratio<1
    if(ratio===1&&state.active.size)active(new Set(),true)
    else if(ratio<1&&!state.active.size)active(new Set(state.selection),true)
    else updateRatio()
  }
  function animateRatio(target){
    const from=currentRatio()
    stopComparison()
    if(from===target||reduceMotion.matches){setRatio(target);return}
    comparisonTarget=target
    const start=performance.now(),duration=280+220*Math.abs(target-from)
    function frame(now){
      const progress=Math.min(1,(now-start)/duration)
      // One easing curve drives both the scene boundary and the selected pill.
      const eased=progress*progress*(3-2*progress)
      setRatio(progress===1?target:from+(target-from)*eased)
      if(progress<1)comparisonFrame=requestAnimationFrame(frame)
      else{comparisonFrame=0;comparisonTarget=null}
    }
    comparisonFrame=requestAnimationFrame(frame)
  }
  function compare(future){
    if(state.split&&!comparisonFrame)lastSplit=state.ratio
    animateRatio(future?0:1)
  }
  function split(){
    if(state.split && !comparisonFrame){lastSplit=state.ratio;compare(true)}
    else animateRatio(lastSplit)
  }
  function updateRatio(){
    const ratio=currentRatio(),position=1-ratio,percent=position*100
    $('ratio').value=String(percent)
    $('ratio').setAttribute('aria-valuetext',`${Math.round(percent)} % ${t('Entwurf')}, ${Math.round(100-percent)} % ${t('Heute')}`)
    $('viewer').style.setProperty('--divide',percent+'%')
    $('viewer').style.setProperty('--ratio',ratio)
    $('compare').style.setProperty('--selection-offset',percent+'%')
    $('divider').classList.toggle('near-left',percent<24)
    $('divider').classList.toggle('near-right',percent>76)
    $('divider').dataset.state=state.split?'split':ratio===1?'today':'design'
    pressed($('now'),ratio===1)
    pressed($('future'),ratio===0)
  }
  const handle=$('divider').querySelector('.handle')
  handle.addEventListener('pointerdown',event=>{
    if(event.button!==0)return
    stopComparison()
    handle.setPointerCapture(event.pointerId)
    event.preventDefault()
  })
  handle.addEventListener('pointermove',event=>{
    if(!handle.hasPointerCapture(event.pointerId))return
    const {left,width}=$('viewer').getBoundingClientRect()
    const position=(event.clientX-left)/width
    setRatio(1-position)
    if(state.split)lastSplit=state.ratio
  })
  handle.addEventListener('lostpointercapture',()=>$('scene').focus({preventScroll:true}))
  $('ratio').oninput=e=>{
    stopComparison()
    setRatio(1-+e.target.value/100)
    if(state.split)lastSplit=state.ratio
  }
  $('ratio').addEventListener('pointerup',()=>$('scene').focus({preventScroll:true}))
  async function jump(id,n){
    dismiss();close()
    await viewer.ensureReady?.(id)
    if(!state.active.has(id) && (n===2||(id===25||id===28)&&n===3)){
      active(include(state.active.size?state.active:state.selection,id))
      notify(studyCopy(id).name+t(' eingeblendet',' enabled'))
    }
    state.id=id;state.view=n
    viewer.nav.jump(id,n);viewer.focus();update()
  }
  function discover(id){
    state.split=false
    state.variant=0
    state.shut=false
    const stop=stops.find(s=>s.id===id)
    state.time=stop.hash.endsWith('-nacht')?2:stop.hash.endsWith('-abend')?1:0
    active(new Set([id]))
    jump(id,stop.view)
  }
  function stepProject(delta){
    const idx=ids.indexOf(state.id)
    const next=ids[(idx+delta+ids.length)%ids.length]
    const stop=stops.find(s=>s.id===next)
    state.split=false
    state.ratio=0
    state.variant=0
    state.shut=false
    state.lettering=null
    active(new Set([next]))
    jump(next,stop?stop.view:0)
  }
  function select(id){
    if(!state.active.has(id))active(include(state.active.size?state.active:state.selection,id))
    jump(id,0)
  }
  function time(next){
    state.time=next??(state.time+1)%3
    viewer.sync();update()
  }
  function close(){
    stopComparison()
    hideMenus()
    if(!panel.open)return
    panel.close();state.modal=false;viewer.nav.clear();$('scene').focus({preventScroll:true})
  }
  function open(label,heading,body){
    hideMenus()
    panel.classList.remove('browser')
    state.modal=true
    viewer.nav.clear()
    sheet.innerHTML=`<div class="sheet-head"><span class="overline">${label}</span><button data-close class="round" autofocus aria-label="Schließen">${icon('x')}</button></div><h2 id="heading">${heading}</h2>${body}`
    localize(sheet)
    if(!panel.open)panel.showModal()
    panel.scrollTop=0;update()
  }
  function info(id){
    const s=studies[id],copy=studyCopy(id),method=methodOf(id)
    const back=lastCatalog&&$('query')
    open(copy.place,copy.name,
      `${back?'<button class="textlink back" data-return>← Zurück zu den Projekten</button>':''}
      <p class="lead">${copy.text}</p>
      ${comparison(num(id))}
      <p>${s.year} · ${s.variants?.[state.variant]??s.author}</p>
      ${back?'<button class="primary" data-discover="'+id+'">Entwurf öffnen</button>':''}
      <details class="source-details"><summary>Quellen</summary>
      <p class="method-note">${t(method.title)}</p>${s.links.map(source).join('')}</details>`)
    bindComparison(sheet)
  }
  function rows(list=ids){
    return list.map(id=>{
      const copy=studyCopy(id)
      return `<div class="row" data-current="${state.id===id}"><button data-select="${id}"><span class="num">${collectionCodeOf(id)}</span><span><b>${copy.name}</b><small>${copy.place} · ${studies[id].year}</small></span></button><button data-info="${id}" aria-label="${t('Über ','About ')+copy.name}">${icon('info',17)}</button><button class="switch" role="switch" aria-checked="${state.active.has(id)}" aria-label="${copy.name+t(' einblenden',' show')}" data-toggle="${id}"></button></div>`
    }).join('')
  }
  let lastCatalog=null
  function catalog(restore=false,section='discover'){
    const previous=restore===true?lastCatalog:null
    lastCatalog=null
    open('Hamburg im Konjunktiv','Projekte',`<div class="filter-head">
      <input id="query" type="search" aria-label="Projekte durchsuchen" placeholder="Projekt suchen …">
      <div class="filter-options"><select id="basis" aria-label="Auswahl">
        <option value="">Alle Projekte</option>
        <option value="scenes">Stadtbilder</option>
        <option value="routes">Mit geführter Tour</option>
        <optgroup label="Gebiete und Themen">${[...new Set(stops.map(s=>s.section))].map(t=>`<option value="topic:${t}">${t}</option>`).join('')}</optgroup>
        <optgroup label="Modellgrundlage">
        ${Object.entries(methods).map(([k,m])=>`<option value="${k}">${m.title}</option>`).join('')}
        </optgroup>
      </select>
      <button class="textlink" data-clear hidden>Zurücksetzen</button></div></div>
      <div class="combine-bar"><b id="activeCount"></b><button class="combine-all" data-all></button></div>
      <div id="models"></div><div id="scenes"></div>`)
    panel.classList.add('browser')
    $('query').value=previous?.query||''
    $('basis').value=previous?.basis||(section==='scenes'?'scenes':'')
    const projectCard=s=>{const copy=studyCopy(s.id);return `<article class="tile card" data-current="${state.id===s.id}">
      <button class="tile-open" data-discover="${s.id}">
        <img loading="lazy" src="${picture(s.no)}" alt="">
        <span>${s.code+' · '+s.year}</span><b>${copy.name}</b><small>${copy.place}</small>
      </button>
      <div class="tile-controls">
        <button class="tile-info" data-info="${s.id}" aria-label="${t('Über ','About ')+copy.name}">${icon('info',16)}</button>
        <button class="switch" role="switch" aria-checked="${state.active.has(s.id)}" aria-label="${copy.name+t(' einblenden',' show')}" data-toggle="${s.id}"></button>
      </div></article>`}
    const sceneCard=s=>{const copy=sceneCopy(s.hash.slice(7));return `<button class="tile" data-scene="${s.hash}">
      <img loading="lazy" src="${picture(s.no)}" alt="">
      <span>${t('Stadtbild')}</span><b>${copy.name}</b><small>${copy.place}</small></button>`}
    function filter(){
      const q=$('query').value.trim(),type=$('basis').value
      const topic=type.startsWith('topic:')?type.slice(6):null
      const found=new Set(searchStudies(q,topic?'':type).filter(id=>!topic||collectionGroupOf(id).title===topic))
      sheet.querySelector('[data-clear]').hidden=!q&&!type
      const empty='<p>Keine Treffer. Versuche einen anderen Ort oder Namen.</p>'
      const scenes=cityScenes.filter(s=>(!type||type==='scenes')&&[s.place,s.name,s.description,...Object.values(sceneCopy(s.hash.slice(7)))].join(' ').toLowerCase().includes(q.toLowerCase()))
      $('models').innerHTML=collectionGroups.map(group=>{
        const matches=stops.filter(s=>group.ids.includes(s.id)&&found.has(s.id))
        return matches.length?'<h3 class="collection-heading">'+group.title+'</h3>'+matches.map(projectCard).join(''):''
      }).join('')||(!scenes.length?empty:'')
      $('scenes').innerHTML=scenes.length?'<h3>Stadtbilder</h3>'+scenes.map(sceneCard).join(''):''
      localize($('models'));localize($('scenes'))
      updateSwitches()
      panel.scrollTop=0
    }
    $('basis').onchange=filter
    sheet.querySelector('[data-clear]').onclick=()=>{$('query').value='';$('basis').value='';filter()}
    $('query').oninput=filter
    $('query').onkeydown=e=>{
      if(e.key==='Enter'){
        const results=sheet.querySelectorAll('[data-discover],[data-scene]')
        if(results.length===1)results[0].click()
      }
    }
    $('models').addEventListener('click',e=>{
      if(e.target.closest('[data-info]'))lastCatalog={query:$('query').value,basis:$('basis').value,scroll:panel.scrollTop}
    })
    filter()
    if(previous)panel.scrollTop=previous.scroll
  }
  const combination=()=>together(ids,state.active.size?state.active:state.selection)
  const allOn=()=>state.active.size===combination().size
  function updateSwitches(){
    sheet.querySelectorAll('[data-toggle]').forEach(el=>el.setAttribute('aria-checked',String(state.active.has(+el.dataset.toggle))))
    if($('activeCount'))$('activeCount').textContent=state.active.size?state.active.size+t(' eingeblendet',' enabled'):t('Hamburg heute')
    const all=sheet.querySelector('[data-all]')
    if(all)all.textContent=t(allOn()?'Alle ausblenden':'Alle kombinieren')
  }
  function favorites(status=''){
    if(viewer.nav.transitioning){notify('Blickpunkt wird angeflogen …');return}
    saved??=entries()
    const current=capture(state,viewer.nav)
    open('Lokale Sammlung','Meine Blicke',`<p>${t('Speichere deinen Blick auf die Stadt.','Save your view of the city.')}</p>
    <div class="save-actions">
      <button class="primary" data-store>${icon('save',17)} Blick merken</button>
      <button class="primary" data-image>${icon('camera',17)} PNG sichern</button>
    </div>
    <button class="textlink" data-import>${icon('camera',16)} Blick aus PNG öffnen</button>
    <input type="file" accept="image/png,.png" hidden data-postcard>
    <p role="status" data-status>${t(status)}</p>
    <h3>${t('Gespeichert')} (${saved.list.length})</h3>
    ${saved.list.map((v,i)=>`<div class="row"><button data-recall="${i}"><span class="num">${collectionCodeOf(v.id)}</span><span><b>${studyCopy(v.id).name}</b><small>${describe(v)}</small></span></button><button class="round" data-remove="${i}" title="Blick entfernen" aria-label="${t('Blick entfernen')} ${i+1}">${icon('delete',16)}</button></div>`).join('')||'<p>Du hast noch keinen Blick gemerkt.</p>'}
    <small class="note">${t('Blicke werden lokal gespeichert. Exportierte PNGs enthalten den Blickpunkt und gegebenenfalls deinen Lichttext.','Views are stored locally. Exported PNGs include the viewpoint and any light message.') }</small>`)
    sheet.querySelector('[data-store]').onclick=()=>favorites(saved.remember(current)?'Blick in diesem Browser gemerkt.':'Nur in dieser Sitzung gespeichert.')
    sheet.querySelector('[data-image]').onclick=()=>{viewer.snapshot();close()}
    for(const b of sheet.querySelectorAll('[data-remove]'))b.onclick=()=>{saved.remove(+b.dataset.remove);favorites('Blick entfernt.')}
    async function recall(v){
      close();dismiss()
      sceneStory=null
      await viewer.ensureReady?.(v.id,v.eye?.[0],v.eye?.[2])
      if(!restore(v,state,viewer))return notify('Dieser Blick kann nicht mehr geöffnet werden.')
      update()
    }
    const input=sheet.querySelector('[data-postcard]')
    sheet.querySelector('[data-import]').onclick=()=>input.click()
    input.onchange=async()=>{
      if(!input.files.length)return
      const v=await readPostcard(input.files[0])
      input.value=''
      if(!input.isConnected||!panel.open)return
      if(v)recall(v)
      else sheet.querySelector('[data-status]').textContent=t('Kein lesbarer Blickpunkt. Wähle eine unveränderte PNG-Datei aus diesem Atlas.')
    }
    for(const b of sheet.querySelectorAll('[data-recall]'))b.onclick=()=>recall(saved.list[+b.dataset.recall])
  }
  function help(){
    const keys=[['Kamera drehen','Ziehen'],['Vor, zurück und seitwärts','W A S D / Pfeile'],['Schneller bewegen','Umschalt'],['Steigen und sinken','E / Q'],['Gehen oder fliegen','G'],['Näher oder weiter','Scrollen / + −'],['Heute oder Entwurf','Leertaste'],['Geteilte Ansicht','V'],['Vorheriger / nächster Entwurf','[ / ]'],['Tour starten oder anhalten','T'],['Blickpunkt wählen','1 – 4'],['Tageszeit','L'],['Eigene Blicke und PNG','B'],['Projekte und Karte','P / M'],['Projektinfo und Hilfe','I / H'],['Vollbild','F']]
    open('Stadt erkunden','Steuerung',`<p>${t('Wähle unter Projekte einen Entwurf oder kombiniere mehrere in Meine Stadt. Ziehe zum Umsehen.','Select a design under Projects or combine several in My city. Drag to look around.')}</p><p>${t('Auf Touchscreens bewegst du dich mit dem Steuerkreis. Zwei Finger ändern die Entfernung.','On touchscreens use the joystick to move. Pinch to zoom.')}</p>
    ${keys.map(([a,b])=>`<div class="key"><span>${a}</span><kbd>${b}</kbd></div>`).join('')}
    <button class="primary" data-credits>Geodaten und Quellen ${icon('go')}</button>`)
  }
  function credits(){
    open('Hamburg im Konjunktiv','Über das Projekt',`<p class="lead">${t('Ein interaktiver Stadtatlas mit alternativen Entwürfen für Hamburg.','An interactive city atlas exploring alternative designs for Hamburg.')}</p>
    <p>${t('Blicke werden lokal im Browser gespeichert.','Saved views are stored locally in the browser.')}</p>
    <h3>Geodaten und Lizenzen</h3><p>${provider} · DL-DE BY 2.0 · ${t('bearbeitet','modified')}</p>
    ${geodata.map(source).join('')}
    <p>© ${t('OpenStreetMap-Mitwirkende','OpenStreetMap contributors')} · ODbL 1.0</p>
    ${source(['OpenStreetMap','https://www.openstreetmap.org/copyright'])}
    <a class="source" data-osm download="hamburg-osm.json.gz">${t('Bearbeitete OSM-Daten','Modified OSM data')} · JSON.GZ ${icon('save',16)}</a>
    ${source(['Open Database License 1.0','https://opendatacommons.org/licenses/odbl/1-0/'])}
    <h3>Quellen</h3>
    ${source(['Das ungebaute Hamburg · Dölling und Galitz (2025)','https://www.dugverlag.de/produkt.php?full=yes&isbn=3-96060-705-9'])}
    ${source(['Concrete Tiles · Poly Haven (CC0)','https://polyhaven.com/a/concrete_tiles'])}
    <p>Three.js · MIT · Lucide · ISC · Manrope / Source Serif 4 · OFL</p>`)
    sheet.querySelector('[data-osm]').href=window.localData?.['hamburg-osm.json.gz']||import.meta.env.BASE_URL+'data/hamburg-osm.json.gz'
  }
  function map(){
    open('Hamburg im Konjunktiv','Karte',`<div class="map-areas" role="group" aria-label="Kartenausschnitt"></div><div class="map-lg">${mapSVG()}<span class="map-scale"></span></div>
      <div class="map-actions">
        <button data-step="in" aria-label="Karte vergrößern">${icon('plus',17)}</button>
        <button data-step="out" aria-label="Karte verkleinern">${icon('minus',17)}</button>
        <button data-step="here">${icon('pin',16)}Standort</button>
        <button data-step="reset">Übersicht</button>
      </div>
      <small>© OpenStreetMap-Mitwirkende · ODbL 1.0</small>
      <p>${t('Wähle einen Entwurf oder einen freien Punkt. Ziehe zum Verschieben.','Select a design or any point on the map. Drag to move the map.')}</p>
      <p><a class="textlink" href="${googleMapsUrl(viewer.camera.position.x,viewer.camera.position.z)}" target="_blank" rel="noopener noreferrer">${icon('pin',15)}${t('Standort in Google Maps öffnen')}${icon('link',14)}</a></p>
      `)
    panel.classList.add('browser')
    installChart(sheet,state,viewer,discover,async(x,z)=>{
      close()
      state.id=nearestStudy(x,z,state.selection)
      await viewer.ensureReady?.(0,x,z)
      viewer.nav.visit(x,z)
      viewer.focus(x,z)
      update()
      notify(t('Freier Blick · ','Free view · ')+studyCopy(state.id).name)
    })
    update()
  }
  panel.addEventListener('cancel',e=>{e.preventDefault();close()})
  panel.addEventListener('click',async e=>{
    if(e.target===panel && e.clientX<panel.getBoundingClientRect().left)return close()
    const b=e.target.closest('button')?.dataset
    if(!b)return
    if('close' in b)close()
    if('return' in b)catalog(true)
    if(b.discover)discover(+b.discover)
    if(b.scene){
      const scene=panoramas.find(p=>p.hash===b.scene)
      close()
      await viewer.ensureReady?.(scene.view.id,scene.view.eye?.[0],scene.view.eye?.[2])
      restore(scene.view,state,viewer)
      sceneStory=scene
      update()

    }
    if(b.select)select(+b.select)
    if(b.info)info(+b.info)
    if('credits' in b)credits()
    if(b.toggle || 'all' in b){
      sceneStory=null
      active(b.toggle?toggleSet(state.active,+b.toggle):(allOn()?new Set():combination()))
      updateSwitches()
    }
  })
  $('variants').onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    if(button.hasAttribute('data-letter')){
      lightEditor(sheet,open,state.lettering,(words,overhead)=>{
        close()
        state.lettering=words
        if(overhead){state.time=2;state.split=false}
        active(include(state.active.size?state.active:state.selection,13))
        if(overhead)jump(13,3)
      })
      return
    }
    if(button.hasAttribute('data-wave')){
      state.lettering=null
      active(include(state.active.size?state.active:state.selection,13))
      return
    }
    if(button.dataset.site){
      const id=+button.dataset.site
      if(id===state.id&&state.active.has(id))return
      active(include(state.active.size?state.active:state.selection,id))
      return
    }
    if(button.dataset.gate!=null){
      state.shut=button.dataset.gate==='1'
      active(include(state.active.size?state.active:state.selection,32))
      return
    }
    state.variant=+button.dataset.variant
    active(include(state.active.size?state.active:state.selection,11))
    notify(studies[11].variants[state.variant])
  }
  const menus=[['menu','options'],['explore','paths'],['time-menu','light'],['language','languages']]
  function hideMenus(){
    for(const [button,body] of menus){
      $(body).hidden=true
      $(button).setAttribute('aria-expanded','false')
    }
  }
  for(const [button,body] of menus){
    $(button).onclick=()=>{
      const show=$(body).hidden
      hideMenus()
      if(show){
        $(body).hidden=false
        $(button).setAttribute('aria-expanded','true')
        if($(button).matches(':focus-visible'))$(body).querySelector('button:enabled').focus()
      }
    }
    $(body).addEventListener('click',e=>{
      if(e.target.closest('button')){hideMenus();if(!panel.open)$('scene').focus()}
    })
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.target.closest('.popover,#menu,#explore,#time-menu,#language'))hideMenus()
  })
  document.addEventListener('focusin',e=>{
    if(!e.target.closest('.popover,#menu,#explore,#time-menu,#language'))hideMenus()
  })
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||panel.open)return
    for(const [key,body] of menus)if(!$(body).hidden){hideMenus();$(key).focus()}
  })
  $('views').onclick=e=>{const b=e.target.closest('button');if(b)jump(state.id,+b.dataset.index)}
  $('now').onclick=()=>compare(false)
  $('future').onclick=()=>compare(true)
  function story(){
    if(!sceneStory)return info(state.id)
    const p=sceneStory,copy=sceneCopy(p.key)
    open(copy.place,copy.name,`<p class="lead">${copy.text}</p>${comparison('blick-'+p.key)}
      <h3>Projekte im Stadtbild</h3>${p.view.selection.map(id=>`<div class="row"><button data-info="${id}">${collectionCodeOf(id)} · ${studyCopy(id).name} ${icon('info',16)}</button></div>`).join('')}`)
    bindComparison(sheet)
  }
  $('info').onclick=story
  $('prev-project').onclick=()=>stepProject(-1)
  $('next-project').onclick=()=>stepProject(1)
  $('home').onclick=()=>{
    state.id=4;state.time=0;state.split=false;state.ratio=0;state.selection=new Set([4])
    active(new Set([4]))
    jump(4,1)
  }
  if($('other-projects')&&location.protocol==='file:')$('other-projects').href='https://fedur.co/'
  $('catalog').onclick=()=>catalog()
  $('map-btn').onclick=map
  $('favorites').onclick=()=>favorites()
  $('credits').onclick=credits
  $('about').onclick=credits
  if($('github'))$('github').onclick=()=>{hideMenus();window.open('https://github.com/B1Z0N/hamburg-im-konjunktiv','_blank','noopener,noreferrer')}
  $('help').onclick=help
  $('light').onclick=e=>{const b=e.target.closest('button');if(b)time(+b.dataset.time)}
  $('mode').onclick=()=>viewer.nav.toggleMode()
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await $('viewer').requestFullscreen()}
    catch{notify('Vollbild wird hier nicht unterstützt.')}
  }
  if(!document.fullscreenEnabled)$('full').hidden=true
  document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=icon(document.fullscreenElement?'small':'full')+t(document.fullscreenElement?'Vollbild verlassen':'Vollbild')})
  window.addEventListener('keydown',e=>{
    if(state.modal||e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
    const k=e.key.toLowerCase()
    const play=()=>{
      if(!state.track){
        if(!tracks[state.id]){notify('Für diesen Entwurf gibt es keine geführte Tour.');return}
        jump(state.id,2)
      }
      $('play').onclick()
    }
    const actions={b:()=>favorites(),' ':()=>compare(comparisonTarget===1||comparisonTarget===null&&!state.active.size),'[':()=>stepProject(-1),']':()=>stepProject(1),t:play,v:split,l:time,m:map,p:()=>catalog(),h:help,i:story,g:$('mode').onclick,f:$('full').onclick,'+':()=>viewer.nav.zoom(1),'=':()=>viewer.nav.zoom(1),'-':()=>viewer.nav.zoom(-1)}
    if(actions[k] && Object.hasOwn(actions,k)){
      if(k===' ' && e.target.matches('button:focus-visible'))return
      hideMenus()
      e.preventDefault();actions[k]()
    }
    if(['1','2','3','4'].includes(k))jump(state.id,+k-1)
  })
  const pad=$('stick')
  function steer(e){
    const box=pad.getBoundingClientRect()
    const x=(e.clientX-box.x)/box.width-.5,y=(e.clientY-box.y)/box.height-.5
    const r=Math.max(.31,Math.hypot(x,y))
    viewer.nav.joystick(x/r,-y/r)
    pad.firstChild.style.transform=`translate(${x/r*78}%,${y/r*78}%)`
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
  pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
  pad.onlostpointercapture=()=>{viewer.nav.joystick(0,0);pad.firstChild.style.transform=''}
  return {notify,update,mapUpdate,catalog,credits,identify:hash=>{sceneStory=panoramas.find(p=>hash.startsWith(p.hash))},close:()=>{close();dismiss()}}
}
