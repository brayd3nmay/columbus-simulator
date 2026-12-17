// Ohio Stadium, November 28, 2026. The final possession began at 1:45.
// Official order, yard lines and final score from the published play-by-play.
// https://ohiostatebuckeyes.com/sports/football/stats/2026/michigan/boxscore/22225
// Individual snap timing and staging are approximations for playback.
export const finalScore = {ohioState:45,michigan:0} as const
export const gameLength = 113
export const snaps = [4, 40, 77] as const
const lineOfScrimmage = [25, 27, 28, 25] as const

export function drive(elapsedSeconds: number) {
  const time = elapsedSeconds % gameLength
  const play = time < 20 ? 0 : time < 56 ? 1 : 2
  const sinceSnap = time - snaps[play]
  const remaining = Math.max(0, 105 - Math.floor(time))
  const series = sinceSnap < 5 ? play : play + 1
  const yard = lineOfScrimmage[series]
  return { time, play, sinceSnap, remaining, down: series + 1, toGo: 35 - yard, yard } as const
}

// There is just one replay clock. Animation samples fractional seconds while
// the two boards and the score strip only change at whole-second boundaries.
export function replayClock() {
  let elapsed = 0, state = drive(0), paused = false
  function seek(time: number) {
    elapsed = time % gameLength
    if (Math.floor(elapsed) !== state.time) state = drive(Math.floor(elapsed))
  }
  return {
    get elapsed() { return elapsed },
    get state() { return state },
    get paused() { return paused },
    toggle() { paused = !paused },
    tick(dt: number) { if (!paused) seek(elapsed + dt) },
    reset() { paused = false; seek(0) },
    next() {
      const snap = snaps[state.play + 1]
      seek(snap === undefined ? 0 : snap - 2)
      paused = false
    },
  }
}
