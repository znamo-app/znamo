import { BookOpen, Library } from "lucide-react";

import { CoverThumbnail } from "@/components/ui/cover-thumbnail";
import { programAssetUrl } from "@/lib/program-queries";
import { readableTextOn } from "@/lib/program-theme";
import type { HomeItem } from "@/lib/use-home-list";

// A course's small picture is an open book. A program's is its logo, else the
// middle of its banner, else books on a shelf, as a stack of cards in its own
// main color if it has one (SLJ-283).
export function HomeItemCover({ item, size }: { item: HomeItem; size?: "default" | "sm" }) {
  if (item.kind === "course") {
    return (
      <CoverThumbnail color="var(--brand-sage)" size={size}>
        <BookOpen />
      </CoverThumbnail>
    );
  }

  const color = item.manifest?.theme?.primary;
  const picture = item.program.logo ?? item.manifest?.banner;
  return (
    <CoverThumbnail
      color={color ?? "var(--brand-apricot)"}
      iconColor={color && readableTextOn(color)}
      size={size}
      stacked
    >
      {picture ? <img alt="" src={programAssetUrl(item.program.id, picture)} /> : <Library />}
    </CoverThumbnail>
  );
}
