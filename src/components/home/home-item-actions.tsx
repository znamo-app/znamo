import type { ReactNode } from "react";

import { CourseContextMenu } from "@/components/course-context-menu";
import { CourseFavoriteToggle } from "@/components/course-progress/course-favorite-toggle";
import { ProgramContextMenu } from "@/components/programs/program-context-menu";
import { ProgramFavoriteToggle } from "@/components/programs/program-favorite-toggle";
import { type HomeItem, homeItemPath } from "@/lib/use-home-list";

// Right-click on a course's or program's card or row.
export function HomeItemMenu({ children, item }: { children: ReactNode; item: HomeItem }) {
  const href = homeItemPath(item);
  if (item.kind === "program") {
    return (
      <ProgramContextMenu href={href} programId={item.program.id}>
        {children}
      </ProgramContextMenu>
    );
  }
  return (
    <CourseContextMenu course={item.course} favorite href={href}>
      {children}
    </CourseContextMenu>
  );
}

export function HomeItemStar({ item, quiet }: { item: HomeItem; quiet?: boolean }) {
  return item.kind === "program" ? (
    <ProgramFavoriteToggle programId={item.program.id} quiet={quiet} />
  ) : (
    <CourseFavoriteToggle courseId={item.course.id} quiet={quiet} />
  );
}
