import { HomeItemCard } from "@/components/home/home-item-card";
import { HomeItemRow } from "@/components/home/home-item-row";
import { PendingImportCard } from "@/components/home/pending-import-card";
import { PendingImportRow } from "@/components/home/pending-import-row";
import { Card, CardContent } from "@/components/ui/card";
import type { CourseListView } from "@/lib/course-list-view";
import type { PendingImport } from "@/lib/sharing-queries";
import type { HomeItem } from "@/lib/use-home-list";

// Small cards that wrap, or full-width ones.
const CARDS_LAYOUT = {
  cards: "grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3",
  list: "flex flex-col gap-3",
} as const;

// Courses and programs in the view picked for Home.
export function HomeItems({ items, view }: { items: HomeItem[]; view: CourseListView }) {
  if (view === "table") {
    return (
      <Card size="sm">
        <CardContent>
          {items.map((item) => (
            <HomeItemRow item={item} key={`${item.kind}/${item.entry.id}`} />
          ))}
        </CardContent>
      </Card>
    );
  }
  return (
    <div className={CARDS_LAYOUT[view]}>
      {items.map((item) => (
        <HomeItemCard isWide={view === "list"} item={item} key={`${item.kind}/${item.entry.id}`} />
      ))}
    </div>
  );
}

// Imports still running (progress, Cancel) or failed (Dismiss), the same way.
// Each joins the courses as soon as it has landed (SLJ-49).
export function HomePendingImports({ pendingImports, view }: { pendingImports: PendingImport[]; view: CourseListView }) {
  if (view === "table") {
    return (
      <Card size="sm">
        <CardContent>
          {pendingImports.map((pendingImport) => (
            <PendingImportRow key={pendingImport.transferId} pendingImport={pendingImport} />
          ))}
        </CardContent>
      </Card>
    );
  }
  return (
    <div className={CARDS_LAYOUT[view]}>
      {pendingImports.map((pendingImport) => (
        <PendingImportCard key={pendingImport.transferId} pendingImport={pendingImport} />
      ))}
    </div>
  );
}
