import { describe, expect, it } from 'vitest'

import { createPause } from './pause.cjs'

function setUp(over = {}) {
  const calls = []
  const pause = createPause({
    resume: async () => void calls.push('resume'),
    suspend: async () => void calls.push('suspend'),
    ...over,
  })
  return { calls, pause }
}

describe('pausing the network', () => {
  it('suspends and resumes once each, however often it is asked', async () => {
    const { calls, pause } = setUp()
    await pause.resume()
    await pause.suspend()
    await pause.suspend()
    await pause.resume()
    await pause.resume()
    expect(calls).toEqual(['suspend', 'resume'])
  })

  it('waits for running work, and for all of it', async () => {
    const { calls, pause } = setUp()
    const finish = []
    const work = [0, 1].map(() => pause.run(() => new Promise((resolve) => finish.push(resolve))))
    await pause.suspend()
    finish[0]('first')
    expect(await work[0]).toBe('first')
    await pause.suspend()
    expect(calls).toEqual([])
    finish[1]()
    await work[1]
    await pause.suspend()
    expect(calls).toEqual(['suspend'])
  })

  it('does nothing when the app is back before the work is done, failed or not', async () => {
    const { calls, pause } = setUp()
    let fail
    const work = pause.run(() => new Promise((_, reject) => (fail = reject)))
    await pause.suspend()
    await pause.resume()
    fail(new Error('no'))
    await expect(work).rejects.toThrow('no')
    await pause.resume()
    expect(calls).toEqual([])
  })

  it('skips a suspend that was taken back before it began', async () => {
    const { calls, pause } = setUp()
    void pause.suspend()
    await pause.resume()
    expect(calls).toEqual([])
  })

  it('resumes only after a slow suspend, and still resumes after a failed one', async () => {
    const calls = []
    const errors = []
    const { pause } = setUp({
      onError: (error) => errors.push(error.message),
      resume: async () => void calls.push('resume'),
      suspend: async () => {
        await new Promise((resolve) => setTimeout(resolve, 10))
        calls.push('suspend')
        throw new Error('stuck')
      },
    })
    void pause.suspend()
    // Started, not finished.
    await new Promise((resolve) => setTimeout(resolve, 1))
    await pause.resume()
    expect(calls).toEqual(['suspend', 'resume'])
    expect(errors).toEqual(['stuck'])
  })
})
