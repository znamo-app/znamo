import { forgetDownloads } from "./downloads";
import { stopFollowing } from "./following";
import { closeProfile } from "./profile";
import { stopWorker } from "./worker";

// Closes the open profile and all that runs for it, as the desktop does before
// opening another (its switchProfile). The root layout then shows "Who's
// learning?", and starts the worker again for whoever is picked. Nothing is deleted.
export function switchProfile(): void {
  stopFollowing();
  stopWorker();
  forgetDownloads();
  closeProfile();
}
