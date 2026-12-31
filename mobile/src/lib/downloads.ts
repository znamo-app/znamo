import { channelItemIds } from "@znamo/course/channel-contents";
import { useSyncExternalStore } from "react";

import { hasCourse } from "./courses";
import i18n from "./i18n";
import { following } from "./following";
import { checkImportedProgram } from "./programs";
import { cancelImport, importCode, isCancelled } from "./worker";

// Downloads by code, for as long as the profile is open. Kept outside the
// screens, so leaving a program's page and coming back shows what's still
// arriving, and one code is never downloaded twice at once (the worker can't
// open the same course twice).

export type Download = { status: "running" } | { message: string; status: "failed" };

// What a download brought.
export type Imported = { id: string; kind: "channel" | "course" | "program" };

type Running = { promise: Promise<Imported | null>; transferId: string };

const running = new Map<string, Running>();
let shown: Readonly<Record<string, Download>> = {};
const listeners = new Set<() => void>();
let count = 0;

function show(code: string, download: Download | null): void {
  const { [code]: _, ...rest } = shown;
  shown = download ? { ...rest, [code]: download } : rest;
  for (const listener of listeners) listener();
}

// By code. One that finished, or was cancelled, is no longer here.
export function useDownloads(): Readonly<Record<string, Download>> {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => shown,
  );
}

// Downloads a course or program, or follows a channel. Null when it was
// cancelled; a failure is both thrown and shown by `useDownloads`.
export function download(code: string): Promise<Imported | null> {
  const already = running.get(code);
  if (already) return already.promise;

  const transferId = `import-${Date.now()}-${++count}`;
  // Not after another profile was opened meanwhile (forgetDownloads).
  const isCurrent = () => running.get(code)?.transferId === transferId;
  const promise = (async () => {
    try {
      const arrived = await importCode(code, transferId);
      const manifest = arrived.kind === "program" ? await checkImportedProgram(arrived.id) : null;
      // Made by a newer Znamo, or damaged: say so, rather than seem to do nothing.
      if (!manifest && !(await hasCourse(arrived.id))) throw new Error(i18n.t("mobile.import.unreadable"));
      if (!isCurrent()) return null;
      // A program or channel is followed from now on.
      if (manifest && arrived.kind === "program") following().recordImport({ ...arrived, programId: arrived.id }, channelItemIds(manifest));
      const imported: Imported = { id: arrived.id, kind: manifest?.kind ?? arrived.kind };
      running.delete(code);
      show(code, null);
      return imported;
    } catch (failure) {
      if (!isCurrent()) return null;
      running.delete(code);
      if (isCancelled(failure)) {
        show(code, null);
        return null;
      }
      show(code, { message: (failure as Error).message, status: "failed" });
      throw failure;
    }
  })();
  running.set(code, { promise, transferId });
  show(code, { status: "running" });
  return promise;
}

// When the profile closes: they end with its worker.
export function forgetDownloads(): void {
  running.clear();
  shown = {};
  for (const listener of listeners) listener();
}

export function cancelDownload(code: string): void {
  const download = running.get(code);
  if (download) void cancelImport(download.transferId).catch(() => {});
}
