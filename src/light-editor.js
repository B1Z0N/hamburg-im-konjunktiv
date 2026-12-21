import {t} from './i18n.js'
import {lightWords,validWords,lightDisplay} from './lettering.js'
import {cols,rows,westCols} from './spiel-layout.js'

export function lightEditor(sheet,open,current,show){
  open('Spielbudenplatz · 2004','Dein Lichttext',`
    <p>${t('Schreibe eine Nachricht aus roten Lichtern.','Write a message using red lights.')}</p>
    <form id="light-form">
      <div class="fields">
        <label>Westen · 4<input type="text" maxlength="4" name="west" aria-label="Westen, bis zu vier Zeichen" autocomplete="off" spellcheck="false"></label>
        <label>Osten · 12<input type="text" maxlength="12" name="east" aria-label="Osten, bis zu zwölf Zeichen" autocomplete="off" spellcheck="false"></label>
      </div>
      <canvas width="848" height="96" role="img"></canvas>
      <small data-preview aria-live="polite"></small>
      <div class="save-actions">
        <button type="submit" class="primary" data-overhead>Nachts von oben</button>
        <button type="button" class="primary" data-here>Hier anzeigen</button>
      </div>
      <button type="button" class="textlink" data-example>Beispiel einsetzen</button>
      <small class="note">${t('Buchstaben, Ziffern, Leerzeichen und ! ? . + – ♥ sind möglich.','Letters, digits, spaces and ! ? . + – ♥ are supported.')}</small>
    </form>`)
  const form=sheet.querySelector('form')
  const canvas=form.querySelector('canvas'),ctx=canvas.getContext('2d')
  const {west,east}=form.elements
  let words
  function redraw(){
    words=lightWords(west.value,east.value)
    const valid=validWords(words)
    const pixels=lightDisplay(words)
    ctx.clearRect(0,0,canvas.width,canvas.height)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      ctx.fillStyle=pixels[j*cols+i]?'#ff634d':'#36474d'
      ctx.beginPath();ctx.arc(12+i*8+(i>=westCols?32:0),20+j*8,3.15,0,Math.PI*2);ctx.fill()
    }
    const label=valid?words.filter(Boolean).join('   ·   '):t('Gib mindestens ein Zeichen ein.')
    canvas.setAttribute('aria-label',t('Lichtvorschau')+' · '+label)
    form.querySelector('[data-preview]').textContent=label
    for(const button of form.querySelectorAll('.primary'))button.disabled=!valid
  }
  function fill([a,b]){
    west.value=a;east.value=b;redraw()
  }
  form.oninput=redraw
  form.onsubmit=e=>{e.preventDefault();if(validWords(words))show(words,true)}
  form.querySelector('[data-here]').onclick=()=>{if(validWords(words))show(words,false)}
  const example=['MOIN','HAMBURG']
  form.querySelector('[data-example]').onclick=()=>fill(example)
  fill(current||example)
}
