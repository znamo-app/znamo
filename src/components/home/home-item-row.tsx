import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { HomeItemMenu, HomeItemStar } from "@/components/home/home-item-actions";
import { HomeItemBadges } from "@/components/home/home-item-badges";
import { HomeItemCover } from "@/components/home/home-item-cover";
import { useEntryStatus } from "@/components/home/use-entry-status";
import { PublishedBy } from "@/components/publishers/publisher-name";
import { ListRow, ListRowActions, ListRowLink, ListRowMeta } from "@/components/ui/list-row";
import { OverflowTooltip } from "@/components/ui/overflow-tooltip";
import { type HomeItem, homeItemPath } from "@/lib/use-home-list";
import { useNewTabLink } from "@/lib/use-new-tab-link";
import { localeCodesText } from "@znamo/course/locale";

// A course or program in Home's table view, one line each. The whole row opens
// it.
export function HomeItemRow({ item }: { item: HomeItem }) {
  const { t } = useTranslation();
  const entryStatus = useEntryStatus();
  const href = homeItemPath(item);
  const newTabLink = useNewTabLink(href);
  const title = item.entry.title || t("programs.untitled");
  const publishers = item.kind === "course" ? item.course.publishedBy : [];

  return (
    <HomeItemMenu item={item}>
      <ListRow data-testid={`home-${item.kind}`}>
        <HomeItemCover item={item} size="sm" />
        {/* Above the row's stretched link, so it toggles instead of opening it. */}
        <ListRowActions>
          <HomeItemStar item={item} />
        </ListRowActions>
        <OverflowTooltip content={title} render={<ListRowLink data-slot="list-row-link" render={<Link to={href} {...newTabLink} />} />}>
          {title}
        </OverflowTooltip>
        <HomeItemBadges item={item} />
        {publishers.length > 0 && (
          <ListRowMeta align="end" className="max-w-40" data-testid="course-publisher" fill>
            <PublishedBy publishers={publishers} />
          </ListRowMeta>
        )}
        <ListRowMeta align="end" data-status={item.entry.status} data-testid="home-status">
          {entryStatus(item.entry)}
        </ListRowMeta>
        <ListRowMeta align="end" className="w-16">
          {item.kind === "course" && (
            <span aria-label={t("courseSearch.localesLabel")}>{localeCodesText(item.course.supportedLocales)}</span>
          )}
        </ListRowMeta>
        <ListRowMeta align="end" className="w-12">
          {item.kind === "course" && item.course.version}
        </ListRowMeta>
      </ListRow>
    </HomeItemMenu>
  );
}
