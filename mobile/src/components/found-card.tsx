import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { useTranslation } from "react-i18next";
import type { ReactNode } from "react";
import { useState } from "react";
import { View } from "react-native";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Text } from "@/components/ui/text";
import { publisherText } from "@/lib/publisher-text";
import type { Found } from "@/lib/worker";
import { space } from "@/theme/theme";

// A download over this is called out before importing, like the desktop's
// Import (SLJ-153).
const LARGE_DOWNLOAD_BYTES = 200 * 1024 * 1024;

export function formatBytes(bytes: number): string {
  const megabytes = bytes / (1024 * 1024);
  if (megabytes < 1) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB`;
}

type Titles = Partial<Record<string, string>> | null;

// A title in the course's own language, else any it has, else the id. (The
// phone has no language setting yet: the course's first language is used.)
function titleIn(titles: Titles, locale: string | undefined, fallback: string): string {
  if (!titles) return fallback;
  return (locale && titles[locale]) || Object.values(titles).find((title) => title) || fallback;
}

// What a scanned or pasted code is (a course, or a program: a list of
// courses, each downloaded later), before importing it: its title,
// who published it (the name it claims with its Publisher ID, since a name
// alone proves nothing), its description, what importing it brings and its
// outline. `actions`: Import and Scan again, below.
const KINDS = { channel: "mobile.channels.channel", course: "mobile.import.kindCourse", program: "mobile.import.kindProgram" } as const;

export function FoundCard({ found, actions }: { found: Found; actions: ReactNode }) {
  const { t } = useTranslation();
  const locale = found.supportedLocales[0] ?? Object.keys(found.locales)[0];
  const text = locale ? found.locales[locale] : undefined;
  const contents = found.contents;
  const publisher = publisherText(t, found.publisherId ? { name: found.publisherName, publisherId: found.publisherId } : null);

  return (
    <Card>
      <Badge variant="success">{t(KINDS[found.kind])}</Badge>
      <CardHeader>
        <CardTitle>{text?.title || t("mobile.import.untitled")}</CardTitle>
        <Text variant="caption">{t("mobile.import.publishedBy", { publisher })}</Text>
      </CardHeader>
      {text?.description ? <CardDescription>{text.description}</CardDescription> : null}
      {contents && (
        <View style={{ gap: space[0.5] }}>
          <Text variant="caption">
            {found.kind === "program"
              ? t("mobile.programs.courseCount", { count: found.courseCount ?? 0 })
              : t("mobile.import.contents", { sections: contents.sections, lessons: contents.lessons, tests: contents.tests })}
          </Text>
          {contents.bytes !== null && <Text variant="caption">{t("mobile.import.size", { size: formatBytes(contents.bytes) })}</Text>}
          {found.peers !== null && found.peers > 0 && <Text variant="caption">{t("mobile.import.sharing", { count: found.peers })}</Text>}
        </View>
      )}
      {found.outline && found.outline.length > 0 && <Outline locale={locale} outline={found.outline} />}
      {contents?.limit && <Alert variant="destructive">{t("mobile.import.tooBig")}</Alert>}
      {contents?.bytes != null && contents.bytes > LARGE_DOWNLOAD_BYTES && (
        <Alert variant="warning">{t("mobile.import.large", { size: formatBytes(contents.bytes) })}</Alert>
      )}
      {actions}
    </Card>
  );
}

// The course's sections, each with how many lessons it has; tapping one
// shows its lessons. The look-up reads titles for the first lessons only
// (packages/p2p/src/course-outline.cjs), so later ones are counted, not named.
function Outline({ outline, locale }: { outline: NonNullable<Found["outline"]>; locale: string | undefined }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <View style={{ gap: space[2] }}>
      <Text variant="eyebrow">{t("mobile.import.outline")}</Text>
      <ItemGroup>
        {outline.flatMap((section) => {
          const isOpen = open === section.id;
          const named = section.lessons.filter((lesson) => lesson.titles !== null);
          const unnamed = section.lessons.length - named.length;
          const rows = [
            <Item key={section.id} onPress={() => setOpen(isOpen ? null : section.id)} selected={isOpen}>
              <ItemContent>
                <ItemTitle>{titleIn(section.titles, locale, section.id)}</ItemTitle>
                <ItemDescription>{t("mobile.course.lessons", { count: section.lessons.length })}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Icon as={isOpen ? ChevronDown : ChevronRight} tone="muted" />
              </ItemActions>
            </Item>,
          ];
          if (isOpen) {
            rows.push(
              <View key={`${section.id}-lessons`} style={{ gap: space[1.5], paddingHorizontal: space[4], paddingVertical: space[3] }}>
                {named.map((lesson) => (
                  <Text key={lesson.id} variant="caption">
                    {`• ${titleIn(lesson.titles, locale, lesson.id)}`}
                  </Text>
                ))}
                {unnamed > 0 && <Text variant="caption">{t("mobile.import.moreLessons", { count: unnamed })}</Text>}
              </View>,
            );
          }
          return rows;
        })}
      </ItemGroup>
    </View>
  );
}
