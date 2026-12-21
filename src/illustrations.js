import {t,locale,setLanguage,localize} from './i18n.js'
import {studyCopy,sceneCopy} from './content.js'
import {stops,cityScenes} from '../guide/stops.js'
export function picture(no,side='entwurf'){
  const file='guide-'+no+'-'+side+'.jpg'
  return window.localData?.[file]||import.meta.env.BASE_URL+'data/'+file
}
export function comparison(no){
  return `<div class="pair" style="--cut:50%">
    <img alt="Entwurf" src="${picture(no)}"><img alt="Heute" src="${picture(no,'heute')}">
    <span>Heute</span><span>Entwurf</span>
    <input type="range" min="0" max="100" value="50" aria-label="Anteil von Hamburg heute in Prozent">
    </div><small class="picture-credit">Modellstudie · © OpenStreetMap-Mitwirkende · LGV (bearbeitet)</small>`
}
export function bindComparison(root){
  const range=root.querySelector('.pair input')
  range.oninput=()=>{
    range.parentNode.style.setProperty('--cut',range.value+'%')
    range.setAttribute('aria-valuetext',range.value+' % '+t('Heute')+', '+(100-range.value)+' % '+t('Entwurf'))
    const [today,design]=range.parentNode.querySelectorAll('span')
    today.hidden=range.value<25
    design.hidden=range.value>75
  }
  range.oninput()
}

// The same downloaded pictures also work on machines without WebGL 2.
export function pictureGuide(){
  const all=[...stops,...cityScenes]
  const root=document.createElement('main')
  root.id='flat'
  document.body.replaceChildren(root)
  const copy=s=>s.id?studyCopy(s.id):sceneCopy(s.hash.slice(7))
  let selected=Math.max(0,all.findIndex(s=>location.hash.startsWith('#'+s.no)||!location.hash&&s.id===4))
  function render(){
    root.innerHTML=`<div class="overline">Hamburg im Konjunktiv · Bildvergleich</div>
      <button class="textlink" data-language>${locale()==='de'?'English':'Deutsch'}</button>
      <p>3D ist hier nicht verfügbar. Ziehe die Trennlinie für den Bildvergleich.</p>
      <select aria-label="Projekt wählen">${all.map((s,i)=>`<option value="${i}">${s.id?s.code+' · ':''}${copy(s).name}</option>`).join('')}</select><article></article>
      <small>© ${t('OpenStreetMap-Mitwirkende','OpenStreetMap contributors')} · Freie und Hansestadt Hamburg, LGV · DL-DE BY 2.0</small>`
    const picker=root.querySelector('select')
    picker.selectedIndex=selected
    picker.onchange=()=>{
      selected=picker.selectedIndex
      const s=all[selected],c=copy(s)
      root.querySelector('article').innerHTML=`<h2>${c.name}</h2>${comparison(s.no)}<p>${c.text}</p>
        ${s.links?.length?`<details><summary>Quellen</summary>${s.links.map(([label,url])=>`<p><a href="${url}">${label}</a></p>`).join('')}</details>`:''}`
      localize(root.querySelector('article'))
      bindComparison(root)
    }
    root.querySelector('[data-language]').onclick=()=>{setLanguage(locale()==='de'?'en':'de');render()}
    localize(root)
    picker.onchange()
  }
  render()
}
