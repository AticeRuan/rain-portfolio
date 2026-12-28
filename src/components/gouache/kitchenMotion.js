// One document scroller. Timeline values are pure and reversible.
export const clamp = n => Math.max(0, Math.min(1, n))
export const range = (p, a, b) => clamp((p - a) / (b - a))
export const smooth = n => n * n * (3 - 2 * n)
export const ease = (p,a,b) => smooth(range(p,a,b))
export const mix = (a,b,t) => a + (b-a)*t

// Every state uses the same sampled strand, including the raised final nest.
// Its shadow, body and highlight are painted together in ordered short sections.
export function noodlePoints(p, count=720) {
  const gather=ease(p,0,.23), food=ease(p,.23,.36)
  const untangle=ease(p,.39,.69), plate=ease(p,.77,1)
  return Array.from({length:count+1},(_,i)=>{
    const t=i/count, a=t*Math.PI*2
    const wave=[18+564*t,174+12*Math.sin(a*2)]
    const knot=[300+112*Math.sin(a*12.1)*(.40+.6*Math.sin(a*2.5)**2),188+70*Math.cos(a*15.3)*(.48+.52*Math.sin(a*1.5)**2)]
    const straight=[56+488*t,181+8*Math.sin(a*1.3)]
    // Project a gently tapering, stacked helix into a three-quarter view.
    const angle=t*Math.PI*2*12.45
    const taper=1-.38*t
    const radius=112*taper+7*Math.sin(angle*.61)+3*Math.sin(angle*2.27)
    const nest=[300+radius*Math.cos(angle),238-76*t+radius*.27*Math.sin(angle)+3.2*Math.sin(angle*1.81)]
    let x=mix(wave[0],knot[0],gather), y=mix(wave[1],knot[1],gather)
    x=mix(x,straight[0],untangle); y=mix(y,straight[1],untangle)
    // The tip coils first; the remaining strand feeds towards it.
    const local=smooth(clamp(plate*1.35-t*.35))
    x=mix(x,nest[0],local); y=mix(y,nest[1],local)
    return [x,y,food]
  })
}

export function pathFrom(points) {
  return points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
}
