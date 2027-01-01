import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { CourseErrorCard } from "@/components/course-error-card";
import { ImportCourseDialog } from "@/components/course-search/import-course-dialog";
import { ErrorBoundary } from "@/components/error-boundary";
import { Home } from "@/components/home/home";
import { ViewOptionsMenu } from "@/components/my-courses/view-options-menu";
import { Page } from "@/components/page/page";
import { Button, ButtonLabel } from "@/components/ui/button";
import { isShareCode } from "@znamo/course/app-links";
import { useHomeView } from "@/lib/course-list-view-queries";

// Import open with nothing in it, with a code from a link, or with one put in
// on Home before there's a course.
type OpenImport = { code: string | null; isFromLink: boolean };

// No toolbar: the sidebar and the window's tab already say Home, and its
// search and Import are at the top of the page itself (SLJ-283).
export const HomePage = () => {
  const { t } = useTranslation();
  const [openImport, setOpenImport] = useState<OpenImport | null>(null);
  const [view, setView] = useHomeView();
  // `/?import=<code>`: a `znamo://import/…` link (SLJ-8) opens Import with
  // the code filled in. Taken out of the address, so Back doesn't reopen it.
  const [searchParams, setSearchParams] = useSearchParams();
  const importParam = searchParams.get("import");
  useEffect(() => {
    if (importParam === null) return;
    if (isShareCode(importParam)) setOpenImport({ code: importParam, isFromLink: true });
    setSearchParams({}, { replace: true });
  }, [importParam, setSearchParams]);

  return (
    <Page squared>
      <ErrorBoundary
        fallback={<CourseErrorCard message={t("courseSearch.error")} />}
      >
        <Home
          actions={
            <>
              <ViewOptionsMenu onViewChange={setView} view={view} />
              <Button
                data-testid="home-import"
                onClick={() => setOpenImport({ code: null, isFromLink: false })}
                title={t("home.import")}
                variant="secondary"
              >
                <Download aria-hidden="true" />
                <ButtonLabel>{t("home.import")}</ButtonLabel>
              </Button>
            </>
          }
          onFindCode={(code) => setOpenImport({ code, isFromLink: false })}
          view={view}
        />
        <ImportCourseDialog
          initialCode={openImport?.code}
          isInitialCodeFromLink={openImport?.isFromLink}
          onOpenChange={(open) => {
            if (!open) setOpenImport(null);
          }}
          open={openImport !== null}
        />
      </ErrorBoundary>
    </Page>
  );
};
