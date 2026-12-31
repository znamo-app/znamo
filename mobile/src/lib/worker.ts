import { Directory } from "expo-file-system";
import { Worklet } from "react-native-bare-kit";
import RPC from "bare-rpc";

// The worker bundle: packages/p2p/src/main.cjs, packed by bare-pack
// (npm run bundle:worker).
import bundle from "../../worker/worker.bundle.mjs";

import { shareCodeFromText } from "@znamo/course/app-links";
import { isValidCourseId } from "@znamo/course/course-id";
import { foundCodeFromPeek } from "@znamo/course/found-code";
import protocol from "@znamo/p2p/protocol.json";
import type { FoundCode } from "@znamo/course/sharing";

import { profilePath } from "./profile";

// The P2P worker (@znamo/p2p), the same as the desktop's, running on the
// phone through Bare Kit (SLJ-20). One at a time, on the open profile's data,
// started when a profile opens and kept until it closes or the app does, so
// imported courses keep seeding while it's open. Bare Kit pauses it by itself
// when the app goes to the background and resumes it when the app is back; the
// worker closes its connections first and opens them again after
// (packages/p2p/src/pause.cjs).

// The worker's command numbers, shared with the desktop and the seeder
// (contract 12 in docs/contracts.md).
const CMD = protocol.commands;
const EVENT = protocol.events;

type Rpc = { request(command: number): { send(data: string): void; reply(encoding: string): Promise<string> } };

// Development only: a local test network ("host:port,…") instead of the public
// one, like the desktop's ZNAMO_DHT_BOOTSTRAP. Set it when starting Metro.
const DHT_BOOTSTRAP = (__DEV__ && process.env.EXPO_PUBLIC_ZNAMO_DHT_BOOTSTRAP) || "";

let rpc: Rpc | null = null;
let running: Worklet | null = null;

function worker(): Rpc {
  if (rpc) return rpc;
  for (const name of ["p2p", "courses", "programs"]) new Directory(`file://${encodeURI(profilePath(name))}`).create({ idempotent: true });
  const worklet = new Worklet();
  worklet.start("/worker.bundle", bundle, ["--znamo-worker", profilePath("p2p"), DHT_BOOTSTRAP]);
  running = worklet;
  // Bare Kit's IPC is a streamx Duplex; its typings differ from bare-stream's.
  rpc = new RPC(worklet.IPC as unknown as ConstructorParameters<typeof RPC>[0], (request) => {
    // What the worker says by itself. One from a worker that was stopped
    // meanwhile is about another profile. Its data is plain bytes here, whose
    // toString() isn't their text as a Buffer's is.
    if (running === worklet && request.command === EVENT.DRIVE_CHANGED) {
      const { driveKey } = JSON.parse(request.data ? new TextDecoder().decode(request.data) : "{}") as { driveKey?: unknown };
      if (typeof driveKey === "string") driveChanged(driveKey);
    }
    if ("reply" in request) request.reply("");
  }) as unknown as Rpc;
  return rpc;
}

async function sendCommand<T>(command: number, payload: unknown): Promise<T> {
  const request = worker().request(command);
  request.send(JSON.stringify(payload));
  const result = JSON.parse((await request.reply("utf-8")) || "{}");
  if (result.error) throw Object.assign(new Error(result.error), { code: result.code });
  return result as T;
}

// Starts the worker ahead of the first import, so it has joined the network
// by the time the student pastes a code.
export function startWorker(): void {
  worker();
}

// Called with the code of something followed when its publisher changed it.
let driveChanged: (driveKey: string) => void = () => {};

export function onDriveChanged(listener: (driveKey: string) => void): void {
  driveChanged = listener;
}

// Following a program or channel (src/lib/following.ts): shared with others
// from this phone too, and told about when it changes.
export async function followDrive(driveKey: string): Promise<void> {
  await sendCommand(CMD.FOLLOW_COURSE, { driveKey });
}

export async function stopFollowingDrive(driveKey: string): Promise<void> {
  await sendCommand(CMD.STOP_SHARING, { driveKey });
}

export async function checkUpdate(driveKey: string): Promise<{ movedTo?: string | null }> {
  return sendCommand(CMD.CHECK_UPDATE, { driveKey });
}

// The newest version of something followed, into the folder `targetPath`.
export async function downloadUpdate(driveKey: string, targetPath: string): Promise<void> {
  await sendCommand(CMD.DOWNLOAD_UPDATE, { driveKey, targetPath });
}

// Before the profile closes, so the next one's starts on its own data. What
// was still waiting for an answer fails.
export function stopWorker(): void {
  rpc = null;
  running?.terminate();
  running = null;
}

// What an import brought: a course into courses/, or a program or channel into
// programs/, with the code it's shared by (a new one, if it moved).
export type Arrived = { id: string; kind: "course" } | { driveKey: string; id: string; kind: "program"; publisherId: string };

export function isCancelled(failure: unknown): boolean {
  return (failure as { code?: unknown } | null)?.code === "CANCELLED";
}

// Finds a course or program among peers by its code (or znamo://import/<code>
// link) and downloads it. With nobody sharing it online it keeps looking,
// until `cancelImport` with the same transfer id.
export async function importCode(code: string, transferId: string): Promise<Arrived> {
  const result = await sendCommand<{ courseId?: string; driveKey: string; kind?: string; programId?: string; publisherId?: string }>(CMD.IMPORT_COURSE, {
    coursesRoot: profilePath("courses"),
    driveKey: shareCodeFromText(code) ?? code.trim(),
    programsRoot: profilePath("programs"),
    transferId,
  });
  return result.kind === "program"
    ? { driveKey: result.driveKey, id: result.programId ?? "", kind: "program", publisherId: result.publisherId ?? "" }
    : { id: result.courseId ?? "", kind: "course" };
}

export async function cancelImport(transferId: string): Promise<void> {
  await sendCommand(CMD.CANCEL_TRANSFER, { transferId });
}

// What a code is, read from those sharing it, without importing anything
// (the desktop's Import does the same first, SLJ-153): its title and
// description in each language, who published it, what importing would
// bring and the course's outline. Everything in it comes from a stranger's
// drive, so it's read through @znamo/course's foundCodeFromPeek, which keeps
// only well-formed fields and caps the texts.
// `id`: the course's or program's own, to tell whether it's already here.
export type Found = Extract<FoundCode, { status: "found" }> & { id: string; peers: number | null };

// Why a code couldn't be looked up: nobody sharing it is online, it isn't
// Znamo's, or something else went wrong.
export class PeekError extends Error {
  constructor(
    readonly code: "NOT_FOUND" | "NOT_ZNAMO" | "ERROR",
    message: string,
  ) {
    super(message);
  }
}

export async function peekCode(code: string): Promise<Found> {
  const request = worker().request(CMD.PEEK_COURSE);
  request.send(JSON.stringify({ driveKey: code, withContents: true }));
  const result = JSON.parse((await request.reply("utf-8")) || "{}");
  if (result.error) throw new PeekError(result.code ?? "ERROR", result.error);
  const found = foundCodeFromPeek(result);
  const id: unknown = result.manifest?.id;
  if (found.status !== "found" || !isValidCourseId(id)) throw new PeekError("NOT_ZNAMO", "Not a Znamo code");
  // How many this phone reached who have it (SLJ-127).
  const peers = typeof result.peers === "number" && Number.isInteger(result.peers) && result.peers >= 0 ? result.peers : null;
  return { ...found, id, peers };
}
