import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { NameStep } from "@/components/onboarding/name-step";
import { PersonaAvatar } from "@/components/persona-avatar";
import { PasswordStep } from "@/components/profile/password-step";
import { StartStage } from "@/components/profile/start-screen";
import { ActionCard, ActionCardTitle } from "@/components/ui/action-card";
import { AvatarBusyRing } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { moveToMiddle } from "@/lib/move-to-middle";
import type { ListedProfile } from "@/lib/profiles";
import type { ProfileAvatar } from "@znamo/profile/avatar";
import { checkProfileName, MAX_PROFILE_NAME_LENGTH } from "@znamo/profile/profile";
import { useProfilesStateQuery } from "@/lib/profiles-queries";
import { useAppState } from "@/lib/use-app-state";

// The launcher (SLJ-57): no profile is open. With none on this computer yet,
// it's the welcome screen asking for a name, which creates the first profile;
// otherwise the picker ("Who's learning?") with a New profile button.
// Opening or creating a profile reloads the window in it.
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

// After a profile with a password is picked, the same page asks for it
// (SLJ-284); nothing of the profile is opened before it's right.
function ProfilePicker({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  const { data: state } = useProfilesStateQuery();
  const [askingFor, setAskingFor] = useState<ListedProfile | null>(null);
  // Back from the password, the keyboard is where it was.
  const [lastPickedId, setLastPickedId] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const headingRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  async function pick(profile: ListedProfile, card: HTMLElement) {
    if (!profile.hasPassword) {
      setOpeningId(profile.id);
      await window.profiles.open(profile.id).catch(() => setOpeningId(null));
      return;
    }

    if (headingRef.current && rowRef.current) {
      setIsMoving(true);
      const others = [...rowRef.current.children].filter((child) => child !== card);
      await moveToMiddle({ fading: [headingRef.current, ...others], picked: card, row: rowRef.current });
      setIsMoving(false);
    }
    setLastPickedId(profile.id);
    setAskingFor(profile);
  }

  if (askingFor) {
    return (
      <PasswordStep
        avatar={profileAvatar(askingFor)}
        onBack={() => setAskingFor(null)}
        onOpen={async (how) => ("error" in (await window.profiles.open(askingFor.id, how)) ? "wrongPassword" : "opened")}
      />
    );
  }

  return (
    <StartStage description={t("profiles.pickerDescription")} headingRef={headingRef} title={t("profiles.pickerTitle")}>
      <div
        className="flex w-full flex-wrap justify-center gap-4"
        data-testid="profile-picker"
        inert={isMoving}
        ref={rowRef}
      >
        {state?.profiles.map((profile) => (
          <ActionCard
            autoFocus={profile.id === lastPickedId}
            className="w-46"
            data-testid="open-profile"
            disabled={openingId !== null}
            key={profile.id}
            onClick={(event) => void pick(profile, event.currentTarget)}
            orientation="vertical"
          >
            <AvatarBusyRing busy={openingId === profile.id}>
              <PersonaAvatar avatar={profileAvatar(profile)} size="lg" />
            </AvatarBusyRing>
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
    </StartStage>
  );
}

function profileAvatar({ avatarColor, id, name, persona, picture }: ListedProfile): ProfileAvatar {
  return { color: avatarColor, name, persona, picture, profileId: id };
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
