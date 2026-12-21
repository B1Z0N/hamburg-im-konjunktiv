import {cols,rows,westCols,eastCols} from './spiel-layout.js'

// Five-bit rows for a small lettering repertoire. An eighth row gives
// umlauts their dots. Unlit columns keep letters and words separate.
const strokes={
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],
  D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
  G:[14,17,16,23,17,17,14],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
  J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
  M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
  P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
  S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
  V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
  Ä:[10,0,14,17,31,17,17,17],Ö:[10,0,14,17,17,17,17,14],Ü:[10,0,17,17,17,17,17,14],
  0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
  3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
  6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
  '!':[4,4,4,4,4,0,4],'?':[14,17,1,2,4,0,4],'.':[0,0,0,0,0,0,4],
  '-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'♥':[0,10,31,31,31,14,4],' ':[]
}

export function lightWords(left,right){
  return [left,right].map((s,k)=>s.normalize('NFC').replaceAll('ẞ','SS').toUpperCase().replaceAll('❤','♥').replace(/[–—]/g,'-')
    .split('').filter(c=>Object.hasOwn(strokes,c)).join('').trim().slice(0,k?12:4).trimEnd())
}
export function validWords(words){
  if(!Array.isArray(words)||words.length!==2||!words.every(w=>typeof w==='string'&&w.length<=12)||!words.some(Boolean))return false
  return lightWords(...words).every((w,i)=>w===words[i])
}
export function lightDisplay(words){
  const data=new Uint8Array(cols*rows)
  for(const [k,text] of words.entries()){
    const width=k?eastCols:westCols
    const start=(k?westCols:0)+Math.floor((width-6*text.length+1)/2)
    for(const [i,letter] of [...text].entries()){
      const glyph=strokes[letter]
      for(const [j,line] of glyph.entries()){
        const offset=start+i*6+(rows-glyph.length+j)*cols
        for(let x=0;x<5;x++)if(line&(16>>x))data[offset+x]=255
      }
    }
  }
  return data
}
