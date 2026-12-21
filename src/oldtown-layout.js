import {inPolygon} from './campus-layout.js'

export const hotel=[[-398,-1917],[-358,-1917],[-359,-1883],[-400,-1886]]
export const kontor=[[-402,-1870],[-361,-1871],[-366,-1822],[-376,-1771],[-390,-1733],[-407,-1729],[-417,-1736],[-422,-1762],[-407,-1814]]
export const yards=[
  [[-390,-1857],[-374,-1857],[-379,-1814],[-394,-1818]],
  [[-396,-1802],[-382,-1799],[-390,-1766],[-396,-1756],[-403,-1756],[-407,-1763],[-406,-1774]]
]
export const site=[[-949,-1854],[-879,-1887],[-885,-1794],[-947,-1798],[-953,-1836]]
export const brick=[[-944,-1817],[-887,-1814],[-888,-1798],[-943,-1800]]
export const library=[[-947,-1849],[-918,-1862],[-887,-1876],[-884,-1850],[-891,-1821],[-915,-1827],[-940,-1825],[-948,-1832]]
export function inOldTown(x,z,active){
  if(active.has(6)&&x>-2171&&x<-2022&&z<-1276&&z>-1502){
    if(inPolygon(x,z,press)||(inPolygon(x,z,publisher)&&!editorialCourts.some(h=>inPolygon(x,z,h))))return true
  }
  if(active.has(15) && x>-425 && x<-350 && z>-1921 && z<-1724){
    if(inPolygon(x,z,hotel)||inPolygon(x,z,kontor))return true
  }
  if(active.has(14) && x>-954 && x<-876 && z>-1890 && z<-1792){
    if(inPolygon(x,z,brick)||inPolygon(x,z,library))return true
  }
  return false
}
// Seat centres on today's square read from the 2026 LGV orthophoto.
export const seats=[]
for(const [row,y] of [275,312,348,414,450,498].entries()){
  for(const [col,x] of [178,258,321,384,448,511,575].entries()){
    if((!row&&col<2)||(row===4&&col===6))continue
    seats.push([-980+(x+(row-2)*.7)/6,-1902+(y-(col-3)*1.24)/6])
  }
}

// Study of gmp's closed perimeter concept. The courtyard layout is inferred.
export const publisher=[[-2168,-1446],[-2108,-1451],[-2062,-1343],[-2050,-1291],[-2151,-1279]]
export const editorialCourts=[
  [[-2149,-1429],[-2120,-1432],[-2101,-1390],[-2144,-1384]],
  [[-2142,-1366],[-2095,-1372],[-2072,-1307],[-2134,-1300]]
]
export const press=[[-2112,-1498],[-2026,-1472],[-2048,-1424],[-2086,-1433]]
