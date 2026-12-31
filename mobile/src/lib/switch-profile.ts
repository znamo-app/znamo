import { forgetDownloads } from "./downloads";
import { stopFollowing } from "./following";
import { closeProfile } from "./profile";
import { stopWorker } from "./worker";

// Closes the open profile and all that runs for it, as the desktop does before
// opening another (its switchProfile). The root layout then shows "Who's
// learning?", and starts the worker again for whoever is picked.
function leaveProfile({ ask }: { ask: boolean }): void {
  stopFollowing();
  stopWorker();
  forgetDownloads();
  closeProfile({ ask });
}

export const switchProfile = () => leaveProfile({ ask: false });

// Nothing is deleted. Unlike switching, the next start asks who's learning too.
export const logOut = () => leaveProfile({ ask: true });
