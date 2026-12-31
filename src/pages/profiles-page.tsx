import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "@/components/language-switcher";
import { NameStep } from "@/components/onboarding/name-step";
import { PersonaAvatar } from "@/components/persona-avatar";
import { ActionCard, ActionCardTitle } from "@/components/ui/action-card";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/ui/logo";
import { Spinner } from "@/components/ui/spinner";
import { checkProfileName, MAX_PROFILE_NAME_LENGTH } from "@znamo/profile/profile";
import { useProfilesStateQuery } from "@/lib/profiles-queries";
import { useAppState } from "@/lib/use-app-state";

// The launcher (SLJ-57): no profile is open. With none on this computer yet,
// it's the welcome screen asking for a name, which creates the first profile;
// otherwise the picker ("Who's learning?") with a New profile button.
// Opening or creating a profile restarts the app into it.
export function ProfilesPage() {
  const { data: state } = useProfilesStateQuery();
  const [isCreating, setIsCreating] = useState(false);

  if (!state) {
    return null;
  }

  return state.profiles.length === 0 || isCreating ? (
    <CreateProfileForm firstProfile={state.profiles.length === 0} onCancel={() => setIsCreating(false)} />
  ) : (
    <ProfilePicker onCreate={() => setIsCreating(true)} />
  );
}

function ProfilePicker({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  const { data: state } = useProfilesStateQuery();
  const { locale, setLocale } = useAppState();
  const [openingId, setOpeningId] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-205 flex-col items-center gap-8" data-testid="profile-picker">
      <div className="absolute top-5 right-5">
        <LanguageSwitcher locale={locale} onLocaleChange={setLocale} />
      </div>
      <Logo />
      <div className="flex flex-col gap-2 text-center">
        <CardTitle render={<h1 />} size="xl">
          {t("profiles.pickerTitle")}
        </CardTitle>
        <CardDescription>{t("profiles.pickerDescription")}</CardDescription>
      </div>
      <div className="flex w-full flex-wrap justify-center gap-4">
        {state?.profiles.map((profile) => (
          <ActionCard
            className="w-46"
            data-testid="open-profile"
            disabled={openingId !== null}
            key={profile.id}
            onClick={() => {
              setOpeningId(profile.id);
              void window.profiles.open(profile.id);
            }}
            orientation="vertical"
          >
            {openingId === profile.id ? (
              <span className="flex size-28 items-center justify-center">
                <Spinner aria-hidden="true" className="size-8" />
              </span>
            ) : (
              <PersonaAvatar
                avatar={{
                  color: profile.avatarColor,
                  name: profile.name,
                  persona: profile.persona,
                  picture: profile.picture,
                  profileId: profile.id,
                }}
                size="lg"
              />
            )}
            <ActionCardTitle>{profile.name}</ActionCardTitle>
          </ActionCard>
        ))}
        <ActionCard
          className="w-46"
          disabled={openingId !== null}
          onClick={onCreate}
          orientation="vertical"
          variant="dashed"
        >
          <span className="flex size-28 items-center justify-center">
            <Plus aria-hidden="true" className="size-9" />
          </span>
          <ActionCardTitle>{t("profiles.newProfile")}</ActionCardTitle>
        </ActionCard>
      </div>
    </div>
  );
}

function CreateProfileForm({ firstProfile, onCancel }: { firstProfile: boolean; onCancel: () => void }) {
  const { t } = useTranslation();
  const { locale } = useAppState();
  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const check = checkProfileName(name);
  const nameError =
    !check.ok && check.problem === "tooLong" ? t("profiles.nameTooLong", { max: MAX_PROFILE_NAME_LENGTH }) : error;

  function handleSubmit() {
    if (!check.ok) return;

    setIsCreating(true);
    window.profiles.create({ locale, name: check.name }).catch((createError: Error) => {
      setIsCreating(false);
      setError(createError.message);
    });
  }

  return (
    <NameStep
      autoFocus
      canContinue={check.ok}
      description={firstProfile ? t("welcomeSubtitle") : t("profiles.newProfileDescription")}
      error={nameError}
      isPending={isCreating}
      name={name}
      onNameChange={setName}
      onSubmit={handleSubmit}
      secondaryAction={
        !firstProfile && (
          <Button disabled={isCreating} onClick={onCancel} size="xl" type="button" variant="ghost">
            {t("profiles.cancel")}
          </Button>
        )
      }
      title={firstProfile ? t("welcomeTitle") : t("profiles.newProfileTitle")}
    />
  );
}
