import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ContinueRow } from "@/components/home/continue-row";
import { HomeItemMenu } from "@/components/home/home-item-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useProfilesStateQuery } from "@/lib/profiles-queries";
import type { HomeCourse } from "@/lib/use-home-list";
import { shareCodeFromText } from "@znamo/course/app-links";

// Home for someone new: where to put the code for the first course, and the
// built-in course for who doesn't have one yet, unless it's hidden (SLJ-283).
// Import takes the code from there (`onFind`).
export function FirstCourse({ builtIn, onFind }: { builtIn?: HomeCourse; onFind: (code: string) => void }) {
  const { t } = useTranslation();
  const { data: profiles } = useProfilesStateQuery();
  const [text, setText] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 pt-12" data-testid="home-first-course">
      <CardTitle render={<h1 />} size="xl">
        {t("home.first.title", { name: profiles?.active?.name ?? "" })}
      </CardTitle>
      <Card>
        <CardContent>
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const code = shareCodeFromText(text);
              setIsInvalid(code === null);
              if (code) onFind(code);
            }}
          >
            <CardDescription>{t("home.first.description")}</CardDescription>
            <div className="flex gap-2.5">
              <Input
                aria-invalid={isInvalid}
                aria-label={t("importCourse.codeLabel")}
                data-testid="home-first-code"
                onChange={(event) => {
                  setText(event.target.value);
                  setIsInvalid(false);
                }}
                placeholder={t("home.first.placeholder")}
                size="lg"
                value={text}
              />
              <Button className="h-12" data-testid="home-first-find" disabled={text.trim() === ""} size="xl" type="submit">
                {t("home.first.find")}
              </Button>
            </div>
            {isInvalid && <FieldError>{t("importCourse.find.invalid")}</FieldError>}
            <CardDescription>{t("home.first.linkHint")}</CardDescription>
          </form>
        </CardContent>
      </Card>
      {builtIn && (
        <Card data-testid="home-first-built-in">
          <CardHeader>
            <CardTitle render={<h2 />} size="lg">
              {t("home.first.noCode")}
            </CardTitle>
            <CardDescription>{t("home.first.builtIn")}</CardDescription>
          </CardHeader>
          <Separator />
          <CardContent>
            <HomeItemMenu item={builtIn}>
              <ContinueRow item={builtIn} variant="secondary" />
            </HomeItemMenu>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
