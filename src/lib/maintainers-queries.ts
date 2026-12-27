import { useMutation, useQuery } from "@tanstack/react-query";

import type { ApprovalsList, MaintainedTarget, MaintainersInfo, ProposalReview } from "@znamo/course/maintainers";
import { queryClient } from "@/lib/query-client";

// Courses maintained by several publishers (SLJ-11). Polled: invites
// answered, approvals and new versions arrive from other computers.

// Of a course (its id) or a program (SLJ-268).
export function useMaintainersQuery(target: string | MaintainedTarget | undefined) {
  const programId = typeof target === "object" && "programId" in target ? target.programId : undefined;
  const courseId = typeof target === "object" && "courseId" in target ? target.courseId : (target as string | undefined);
  return useQuery<MaintainersInfo | null>({
    enabled: Boolean(programId || courseId),
    queryKey: programId ? ["maintainers", "program", programId] : ["maintainers", "course", courseId],
    queryFn: () => window.maintainers.get(programId ? { programId } : courseId!),
    refetchInterval: 5_000,
    staleTime: 0,
  });
}

export function useApprovalsQuery() {
  return useQuery<ApprovalsList>({
    queryKey: ["maintainers", "approvals"],
    queryFn: () => window.maintainers.listApprovals(),
    refetchInterval: 10_000,
    staleTime: 0,
  });
}

// Only for someone else's proposal still waiting (`enabled`): a decided one's
// drive may be gone, and ours is open in the worker as our own.
export function useProposalReviewQuery(publicId: string | undefined, hash: string | undefined, enabled = true) {
  return useQuery<ProposalReview>({
    enabled: Boolean(publicId && hash) && enabled,
    queryKey: ["maintainers", "review", publicId, hash],
    queryFn: () => window.maintainers.review({ hash: hash!, publicId: publicId! }),
    retry: false,
  });
}

const refreshMaintainers = () => queryClient.invalidateQueries({ queryKey: ["maintainers"] });

// Defined once, not per render (see program-queries.ts).
const invite = (input: MaintainedTarget & { publisherId: string }) => window.maintainers.invite(input);
const accept = (code: string) => window.maintainers.accept(code);
const startSharing = (input: MaintainedTarget & { quorum: number }) => window.maintainers.startSharing(input);
const proposeChange = (input: MaintainedTarget & { publisherIds: string[]; quorum: number }) =>
  window.maintainers.proposeChange(input);
const approve = (input: { hash: string; publicId: string }) => window.maintainers.approve(input);
const previewProposal = (input: { hash: string; publicId: string }) => window.maintainers.preview(input);
const withdraw = (input: { hash: string; publicId: string }) => window.maintainers.withdraw(input);
const requestChanges = (input: { hash: string; note: string; publicId: string }) =>
  window.maintainers.requestChanges(input);

export function useInviteMaintainerMutation() {
  return useMutation<{ code: string }, Error, MaintainedTarget & { publisherId: string }>({
    mutationFn: invite,
    onSuccess: refreshMaintainers,
  });
}

export function useAcceptMaintainerInviteMutation() {
  return useMutation<{ publicId: string }, Error, string>({ mutationFn: accept, onSuccess: refreshMaintainers });
}

export function useStartSharingMutation() {
  return useMutation<void, Error, MaintainedTarget & { quorum: number }>({
    mutationFn: startSharing,
    onSuccess: refreshMaintainers,
  });
}

// SLJ-70: asks to change who maintains a shared course, or the rule.
export function useProposeChangeMutation() {
  return useMutation<void, Error, MaintainedTarget & { publisherIds: string[]; quorum: number }>({
    mutationFn: proposeChange,
    onSuccess: refreshMaintainers,
  });
}

export function useApproveMutation() {
  return useMutation<void, Error, { hash: string; publicId: string }>({ mutationFn: approve, onSuccess: refreshMaintainers });
}

// SLJ-110: withdraws your own waiting version.
export function useWithdrawProposalMutation() {
  return useMutation<void, Error, { hash: string; publicId: string }>({ mutationFn: withdraw, onSuccess: refreshMaintainers });
}

export function useRequestChangesMutation() {
  return useMutation<void, Error, { hash: string; note: string; publicId: string }>({
    mutationFn: requestChanges,
    onSuccess: refreshMaintainers,
  });
}

// Your copy of a program (SLJ-268) or a course (SLJ-269) becomes the one online
// now. The program is read again before its editor starts over from it (see
// ProgramEditorPage). A course's data is dropped instead: its editors close
// until it's read again, so none goes on with the text from before.
const takeLatest = (target: MaintainedTarget) => window.maintainers.takeLatest(target);

export function useTakeLatestMutation() {
  return useMutation<void, Error, MaintainedTarget>({
    mutationFn: takeLatest,
    onSuccess: async (_result, target) => {
      if ("courseId" in target) {
        await queryClient.resetQueries({ queryKey: ["courses"] });
        await refreshMaintainers();
        return;
      }
      await queryClient.refetchQueries({ queryKey: ["programs", "detail", target.programId] });
      void queryClient.invalidateQueries({ queryKey: ["programs", "list"] });
      await refreshMaintainers();
    },
  });
}

// The rules a course with `count` maintainers can have: more than half, so
// two different versions can never both be approved.
export function quorumChoices(count: number): number[] {
  const choices: number[] = [];
  for (let quorum = Math.floor(count / 2) + 1; quorum <= count; quorum++) choices.push(quorum);
  return choices;
}

// A publisher id, short enough to show until publisher profiles (SLJ-31)
// give people names.
export function shortPublisherId(publisherId: string): string {
  return publisherId.slice(0, 8);
}

// This profile's publisher id (empty while there's no identity), to tell
// "you" apart in a course's maintainers.
export function useOwnPublisherIdQuery() {
  return useQuery<string>({
    queryKey: ["maintainers", "self"],
    queryFn: () => window.sharing.getCreatorKey(),
    staleTime: 60_000,
  });
}

// "Preview as student" (SLJ-67): the proposed version's files downloaded for
// a look; returns the id its course page opens under.
export function usePreviewProposalMutation() {
  return useMutation<{ courseId: string }, Error, { hash: string; publicId: string }>({ mutationFn: previewProposal });
}
