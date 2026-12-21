import {maglev,tram,motorway} from '../src/routes.js'

// Keep the vegetation masks aligned with the route geometry.
const sample = r => Array.from({length:Math.ceil(r.length/3)+1},(_,i)=>{
  const [x,,z]=r.at(i*3)
  return [x,z]
})
process.stdout.write(JSON.stringify({24:sample(motorway),29:sample(maglev),30:sample(tram)}))
