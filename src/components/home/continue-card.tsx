import { ContinueRow } from "@/components/home/continue-row";
import { Card, CardContent } from "@/components/ui/card";
import type { HomeCourse } from "@/lib/use-home-list";

// The course to go on with, or one to start when none is in progress
// (SLJ-283). Its button is Home's only main one.
export function ContinueCard({ item }: { item: HomeCourse }) {
  return (
    <Card data-testid="home-continue" size="sm">
      <CardContent>
        <ContinueRow item={item} variant="default" />
      </CardContent>
    </Card>
  );
}
