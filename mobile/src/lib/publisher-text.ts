import type { TFunction } from "i18next";

import type { CoursePublisher } from "@znamo/course/publishers";

// A publisher as shown everywhere: the name they gave with the start of their
// Publisher ID, since a name alone proves nothing.
export function publisherText(t: TFunction, publisher: CoursePublisher | null): string {
  if (!publisher) return t("mobile.import.noPublisher");
  const id = publisher.publisherId.slice(0, 8);
  return publisher.name ? t("mobile.import.publisherNamed", { id, name: publisher.name }) : t("mobile.import.publisherId", { id });
}
