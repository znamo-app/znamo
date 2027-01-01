// A worker that only opens a publishing identity's file with its password
// (SLJ-284): "Who's learning?" checks the password before the profile opens,
// while the profile's own worker (main.cjs) isn't running yet. It has no store
// and no network, so nothing of the profile is touched, and it ends after one
// answer. Runs in Bare, started by electron/bare-worker.ts
// (openIdentityFile), over the same pipe and RPC numbers as main.cjs.

const RPC = require('bare-rpc')
const Pipe = require('bare-pipe')
const { openIdentityFile } = require('./identity-file.cjs')
const protocol = require('./protocol.json')

new RPC(new Pipe(3), (req) => {
  if (req.command !== protocol.commands.OPEN_IDENTITY) {
    req.reply(JSON.stringify({ error: `Unknown command ${req.command}` }))
    return
  }
  req.reply(openIdentityReply(req.data))
})

function openIdentityReply(data) {
  try {
    const { password, text } = JSON.parse(data.toString())
    const { courses, primaryKey, publisherId } = openIdentityFile(text, password)
    const reply = JSON.stringify({ courses, key: primaryKey.toString('base64'), publisherId })
    primaryKey.fill(0)
    return reply
  } catch (error) {
    return JSON.stringify({ code: error.code, error: error.message })
  }
}
