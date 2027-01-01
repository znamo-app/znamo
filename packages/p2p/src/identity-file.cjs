// Opening a publishing identity's file (or a copy of it, when restoring) with
// its password. Used by the worker (main.cjs) and by the small one that only
// checks a password (identity-opener.cjs).

const IdEncoding = require('hypercore-id-encoding')
const { IdentityBackupError, openIdentityBackup } = require('./identity-backup.cjs')
const { creatorKeyPair } = require('./identity-keys.cjs')

// The key inside must be the identity the file's public part names.
function openIdentityFile(text, password) {
  const opened = openIdentityBackup(text, password)
  if (IdEncoding.normalize(creatorKeyPair(opened.primaryKey).publicKey) !== opened.publisherId) {
    throw new IdentityBackupError('INVALID_FILE', 'This identity backup is damaged')
  }
  return opened
}

module.exports = { openIdentityFile }
