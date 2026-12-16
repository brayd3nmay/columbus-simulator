// NOAA's fractional-year approximation. Local geometry uses east for X
// and south for Z. Use the campus reference time (16:50:39 EST) so the
// sun sits just left of the towers when viewed from Thompson Library.
export function solarDirection(utc:Date, latitude=40, longitude=-83.012) {
  const rad=Math.PI/180
  const year=utc.getUTCFullYear()
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000
  const g=2*Math.PI*((utc.valueOf()-Date.UTC(year,0,1))/86400000-.5)/days
  const c=Math.cos,s=Math.sin
  const decl=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g)
  const eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
  const mins=utc.getUTCHours()*60+utc.getUTCMinutes()+utc.getUTCSeconds()/60
  const hour=((mins+eq+4*longitude)/4-180)*rad
  const lat=latitude*rad
  const east=-s(hour)*c(decl)
  const south=c(hour)*s(lat)*c(decl)-c(lat)*s(decl)
  const altitude=Math.asin(s(lat)*s(decl)+c(lat)*c(decl)*c(hour))/rad
  // Near sunset, refraction lifts the apparent disk by about a quarter degree.
  const correction=altitude>-.575&&altitude<5?
    (1735+altitude*(-518.2+altitude*(103.4+altitude*(-12.79+altitude*.711))))/3600:0
  const height=(altitude+correction)*rad
  const k=c(height)/Math.hypot(east,south)
  return [east*k,s(height),south*k] as const
}

export const sunset=solarDirection(new Date('2026-12-16T21:50:39Z'))
