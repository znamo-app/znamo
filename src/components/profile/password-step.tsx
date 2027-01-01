import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { PersonaAvatar } from "@/components/persona-avatar";
import { StartStage } from "@/components/profile/start-screen";
import { AvatarBusyRing } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CardDescription } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";
import type { OpenProfileWith } from "@/lib/profiles";
import type { ProfileAvatar } from "@znamo/profile/avatar";

// The password of a profile's publishing identity, asked for before its Home
// (SLJ-55, SLJ-284): after it was picked in "Who's learning?", or at start
// when it's the only profile. It's for publishing and doesn't lock the
// profile, so "Open without publishing" is always there, and the words never
// say that it's locked. `onOpen` says whether the password was right; then
// this stays, busy, until Home replaces it.
export function PasswordStep({
  avatar,
  onBack,
  onOpen,
}: {
  avatar: ProfileAvatar;
  onBack: () => void;
  onOpen: (how: OpenProfileWith) => Promise<"opened" | "wrongPassword">;
}) {
  const { t } = useTranslation();
  const [password, setPassword] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: result, isError, isPending, mutate, reset } = useMutation({
    mutationFn: onOpen,
    onSuccess: (next) => {
      if (next === "wrongPassword") inputRef.current?.select();
    },
  });
  const isWrong = result === "wrongPassword";
  const isBusy = isPending || result === "opened";
  const error = isWrong ? t("profiles.wrongPassword") : isError ? t("profiles.openFailed") : null;

  return (
    <StartStage
      description={t("profiles.passwordDescription")}
      onBack={isBusy ? undefined : onBack}
      title={t("profiles.greeting", { name: avatar.name })}
    >
      <form
        aria-busy={isBusy}
        // Its picture is where it was on its card in "Who's learning?".
        className="flex w-full max-w-100 flex-col items-center gap-6 pt-5.25"
        data-testid="publisher-password-gate"
        onSubmit={(event) => {
          event.preventDefault();
          if (password && !isBusy) mutate({ password });
        }}
      >
        <AvatarBusyRing busy={isBusy}>
          <PersonaAvatar avatar={avatar} size="lg" />
        </AvatarBusyRing>
        <div className="flex w-full animate-in flex-col items-center gap-6 duration-200 fade-in motion-reduce:animate-none">
          <Field>
            <FieldLabel htmlFor="profile-password">{t("publisherIdentity.password")}</FieldLabel>
            <div className="flex gap-2.5">
              <PasswordInput
                aria-describedby={error ? "profile-password-error" : undefined}
                aria-invalid={isWrong}
                autoComplete="current-password"
                autoFocus
                hideLabel={t("profiles.hidePassword")}
                id="profile-password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) reset();
                }}
                readOnly={isBusy}
                ref={inputRef}
                showLabel={t("profiles.showPassword")}
                size="lg"
                value={password}
                variant="filled"
              />
              <Button className="h-12" data-testid="unlock-identity" disabled={!password || isBusy} size="xl" type="submit">
                {t("profiles.open")}
              </Button>
            </div>
            {error && <FieldError id="profile-password-error">{error}</FieldError>}
          </Field>
          {/* As wide as its words, which are wider than the field. */}
          <div className="flex w-max max-w-[calc(100vw-2.5rem)] flex-col items-center gap-1 text-center">
            <Button
              data-testid="open-without-publishing"
              disabled={isBusy}
              onClick={() => mutate({ withoutPublishing: true })}
              type="button"
              variant="link"
            >
              {t("publisherIdentity.openWithoutPublishing")}
            </Button>
            <CardDescription>{t("profiles.withoutPublishingHint")}</CardDescription>
            <CardDescription>{t("profiles.passwordProtects")}</CardDescription>
            {isWrong && <CardDescription>{t("profiles.passwordForgotten")}</CardDescription>}
          </div>
        </div>
      </form>
    </StartStage>
  );
}
