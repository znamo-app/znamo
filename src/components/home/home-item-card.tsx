import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { HomeItemMenu, HomeItemStar } from "@/components/home/home-item-actions";
import { HomeItemBadges } from "@/components/home/home-item-badges";
import { HomeItemCover } from "@/components/home/home-item-cover";
import { useEntryStatus } from "@/components/home/use-entry-status";
import { PublishedBy } from "@/components/publishers/publisher-name";
import { Card, CardContent, CardDescription, CardLink, CardTitle } from "@/components/ui/card";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { Progress } from "@/components/ui/progress";
import { type HomeItem, homeItemPath } from "@/lib/use-home-list";
import { useNewTabLink } from "@/lib/use-new-tab-link";
import { localeCodesText } from "@znamo/course/locale";

// A course or program as a card: its small picture, title, how far along it
// is, and its star. The whole card opens it. `isWide` (the list view) adds
// what it's about, who published it, its languages and version.
export function HomeItemCard({ isWide = false, item }: { isWide?: boolean; item: HomeItem }) {
  const { t } = useTranslation();
  const entryStatus = useEntryStatus();
  const href = homeItemPath(item);
  const newTabLink = useNewTabLink(href);
  const title = item.entry.title || t("programs.untitled");
  const publishers = item.kind === "course" ? item.course.publishedBy : [];

  return (
    <HomeItemMenu item={item}>
      <Card className="min-w-0" data-testid={`home-${item.kind}`}>
        <CardContent className="flex flex-1 items-center gap-3">
          <HomeItemCover item={item} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <CardTitle>
              <OverflowTooltip content={title} render={<CardLink data-slot="card-link" render={<Link to={href} {...newTabLink} />} />}>
                <span className="line-clamp-2 wrap-anywhere">{title}</span>
              </OverflowTooltip>
            </CardTitle>
            <CardDescription data-status={item.entry.status} data-testid="home-status">
              {entryStatus(item.entry)}
            </CardDescription>
            <div className="flex min-w-0 flex-wrap items-center gap-2 empty:hidden">
              <HomeItemBadges item={item} />
            </div>
          </div>
          {/* Above the card's stretched link, so it toggles instead of opening it. */}
          <div className="relative z-10 self-start">
            <HomeItemStar item={item} quiet />
          </div>
        </CardContent>
        {isWide && (
          <CardContent className="flex flex-col gap-1 empty:hidden">
            {item.entry.description && <CardDescription className="line-clamp-3">{item.entry.description}</CardDescription>}
            {item.kind === "course" && (
              <CardDescription className="flex flex-wrap gap-x-3">
                {publishers.length > 0 && (
                  <span data-testid="course-publisher">
                    <PublishedBy publishers={publishers} />
                  </span>
                )}
                <span aria-label={t("courseSearch.localesLabel")}>{localeCodesText(item.course.supportedLocales)}</span>
                <span>{item.course.version}</span>
              </CardDescription>
            )}
          </CardContent>
        )}
        <CardContent>
          <Progress aria-label={t("home.progress")} value={item.entry.percent} />
        </CardContent>
      </Card>
    </HomeItemMenu>
  );
}
