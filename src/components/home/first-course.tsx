import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useProfilesStateQuery } from "@/lib/profiles-queries";
import { shareCodeFromText } from "@znamo/course/app-links";

// Home before there's a course: where to put the code for the first one
// (SLJ-283). Import takes it from there (`onFind`).
export function FirstCourse({ onFind }: { onFind: (code: string) => void }) {
  const { t } = useTranslation();
  const { data: profiles } = useProfilesStateQuery();
  const [text, setText] = useState("");
  const [isInvalid, setIsInvalid] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 pt-12" data-testid="home-first-course">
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
                autoFocus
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
    </div>
  );
}
