const lastInLine = new Map<string, Promise<unknown>>();

// Runs `job` once every earlier job with the same key has finished, in the
// order asked; jobs with different keys don't wait for each other. For work
// that reads files, changes what it read and writes it back: two at once
// would undo each other's changes. A failure reaches only its own caller.
//
// A job must not wait for another one with its own key: it would wait forever.
export function inTurn<T>(key: string, job: () => Promise<T>): Promise<T> {
  const previous = lastInLine.get(key) ?? Promise.resolve();
  const current = previous.catch(() => {}).then(job);

  lastInLine.set(key, current);

  const forget = () => {
    if (lastInLine.get(key) === current) lastInLine.delete(key);
  };
  current.then(forget, forget);

  return current;
}
