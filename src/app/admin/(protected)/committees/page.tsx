import { repository } from "@/lib/repository";
import { events } from "@/data/events";
import { CommitteesAdmin } from "@/components/committees-admin";
export const dynamic = "force-dynamic";
export default async function CommitteesAdminPage() {
  const state = await repository().snapshot();
  return (
    <CommitteesAdmin
      events={events.map((e) => ({
        id: e.id,
        shortTitle: e.shortTitle,
        committees: e.categories.map((c) => ({ id: c.id, name: c.name })),
      }))}
      presidingOfficers={state.presiding_officers ?? []}
      committeeSessions={state.committee_sessions ?? []}
      documents={state.documents ?? []}
      evaluations={state.evaluations ?? []}
      reimbursements={state.reimbursements ?? []}
      allocations={state.allocations}
      registrations={state.registrations}
      notifications={state.notifications ?? []}
    />
  );
}
