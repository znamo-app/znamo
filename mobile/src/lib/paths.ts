import { Paths } from "expo-file-system";

// The app's documents folder as a plain path (the worker wants paths, not
// file:// URIs). The person's own data is in their profile's folder inside it
// (profile.ts).
export function documentPath(): string {
  return decodeURI(Paths.document.uri.replace(/^file:\/\//, "")).replace(/\/$/, "");
}
