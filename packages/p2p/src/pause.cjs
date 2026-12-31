// Pausing the network while the phone app is in the background (SLJ-272).
//
// Bare Kit pauses the whole worker then, and Bare says so first ('suspend',
// then 'resume' when the app is back). Without closing the connections, the
// people at the other end would wait on a phone that no longer answers, and
// the phone would come back to connections that died meanwhile.
//
// Work already asked for (an import) finishes first, so a quick look at
// another app doesn't break a download. The desktop and the seeder are never
// suspended.
function createPause({ onError = () => {}, resume, suspend }) {
  let running = 0
  let wanted = false
  let paused = false
  // One change at a time: a resume waits for the suspend before it.
  let changing = Promise.resolve()

  function settle() {
    changing = changing
      .then(async () => {
        const next = wanted && running === 0
        // Paused already, or resumed: only a real change does anything. Work
        // that starts while paused (none today) doesn't wake the network.
        if (next && !paused) {
          paused = true
          await suspend()
        } else if (!wanted && paused) {
          paused = false
          await resume()
        }
      })
      .catch(onError)
    return changing
  }

  return {
    resume() {
      wanted = false
      return settle()
    },
    // Runs a piece of work, holding off a pause until it's done.
    async run(work) {
      running += 1
      try {
        return await work()
      } finally {
        running -= 1
        if (wanted) settle()
      }
    },
    suspend() {
      wanted = true
      return settle()
    },
  }
}

module.exports = { createPause }
