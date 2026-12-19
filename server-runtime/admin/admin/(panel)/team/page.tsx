import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";
import { ConfirmForm } from "@/components/admin/crm/ConfirmForm";
import { Badge, Button, Card, Empty, Notice, PageHeader, Select, fmtDateTime } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { ROLES, roleLabel, type Role } from "@/lib/admin/roles";
import { db, profiles, users } from "@/lib/db";
import { cancelInvite, changeRole, inviteStaff, resendInvite, setActive } from "./actions";
import { InviteForm } from "./InviteForm";
import "../../crm.css";

export const metadata: Metadata = { title: "Team" };

const DONE: Record<string, { tone: "success" | "warn" | "error"; text: string }> = {
  role: { tone: "success", text: "Role changed. It applies from their next page." },
  deactivated: { tone: "success", text: "Deactivated. They can no longer open the admin." },
  reactivated: { tone: "success", text: "Reactivated. They can sign in again with their old password." },
  resent: { tone: "success", text: "Invite sent again." },
  cancelled: { tone: "success", text: "Invite withdrawn." },
  accepted: { tone: "warn", text: "They have already accepted the invite. If they forgot their password, they can use “Forgot password” on the sign-in page." },
  "resend-error": { tone: "error", text: "The invite couldn’t be sent again just now. Please try again in a minute." },
  "last-admin": { tone: "error", text: "There must always be at least one active admin. Make someone else an admin first." },
  "self-role": { tone: "warn", text: "You can’t change your own role. Ask another admin." },
  "self-deactivate": { tone: "warn", text: "You can’t deactivate yourself. Ask another admin." },
  self: { tone: "warn", text: "That doesn’t apply to your own account." },
  missing: { tone: "warn", text: "That person is no longer on the team." },
  error: { tone: "error", text: "That change couldn’t be saved. Please try again." },
};

type Member = { id: string; email: string; full_name: string | null; role: Role; active: boolean; created_at: string; last_seen_at: string | null };

export default async function TeamPage({ searchParams }: PageProps<"/admin/team">) {
  const staff = await requireStaff("team");
  const sp = await searchParams;
  const done = typeof sp.done === "string" ? sp.done : "";

  const [profileRows, userRows] = await Promise.all([
    db
      .select({
        id: profiles.id,
        email: profiles.email,
        full_name: profiles.fullName,
        role: profiles.role,
        active: profiles.active,
        created_at: profiles.createdAt,
        last_seen_at: profiles.lastSeenAt,
      })
      .from(profiles)
      .orderBy(desc(profiles.active), asc(profiles.fullName)),
    db
      .select({
        id: users.id,
        emailConfirmedAt: users.emailConfirmedAt,
        invitedAt: users.invitedAt,
        createdAt: users.createdAt,
      })
      .from(users),
  ]);

  const auth = new Map(
    userRows.map((u) => [
      u.id,
      {
        email_confirmed_at: u.emailConfirmedAt,
        last_sign_in_at: null,
        invited_at: u.invitedAt ?? u.createdAt,
      },
    ]),
  );

  const members: Member[] = profileRows.map((p) => ({
    ...p,
    active: Boolean(p.active),
  }));
  const admins = members.filter((m) => m.role === "admin" && m.active).length;

  return (
    <>
      <PageHeader
        title="Team"
        description="Who can sign in to this admin, and what each person can do. Invite new staff, change roles, or switch off access for someone who has left."
      />
      {DONE[done] && <Notice tone={DONE[done].tone}>{DONE[done].text}</Notice>}

      <div className="a-grid" style={{ gap: 16 }}>
        <Card title="Invite someone" description="They get an email with a link to choose their own password. The link works once, for 24 hours.">
          <InviteForm action={inviteStaff} />
          <ul className="a-roles" style={{ marginTop: 16 }}>
            {ROLES.map((r) => (
              <li key={r.value}>
                <strong>{r.label}:</strong> {r.description}
              </li>
            ))}
          </ul>
        </Card>

        <Card
          flush
          title={`${members.length} ${members.length === 1 ? "person" : "people"}`}
          description="Deactivated people keep their name on past enquiries and notes, but can't sign in."
        >
          {members.length === 0 ? (
            <Empty title="Nobody on the team yet">
              <p>Invite your colleagues with the form above.</p>
            </Empty>
          ) : (
            <div className="a-table-wrap">
              <table className="a-table a-team">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Access</th>
                    <th>Last seen</th>
                    <th>Change</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => {
                    const u = auth.get(m.id);
                    const pending = Boolean(u && !u.email_confirmed_at && !u.last_sign_in_at);
                    const seen = [m.last_seen_at, u?.last_sign_in_at].filter(Boolean).sort().pop() ?? null;
                    const me = m.id === staff.id;
                    const lastAdmin = m.role === "admin" && m.active && admins <= 1;
                    return (
                      <tr key={m.id} className={m.active ? undefined : "a-team-row--off"}>
                        <td data-label="Name">
                          <strong>{m.full_name || m.email.split("@")[0]}</strong> {me && <span className="a-team-me">(you)</span>}
                          <span className="a-sub">{m.email}</span>
                        </td>
                        <td data-label="Role">
                          <Badge tone={m.role === "admin" ? "red" : m.role === "editor" ? "violet" : "blue"} plain>
                            {roleLabel(m.role)}
                          </Badge>
                        </td>
                        <td data-label="Access">
                          {!m.active ? (
                            <Badge tone="gray">Deactivated</Badge>
                          ) : pending ? (
                            <Badge tone="amber">Invite not accepted yet</Badge>
                          ) : (
                            <Badge tone="green">Active</Badge>
                          )}
                        </td>
                        <td data-label="Last seen" className="a-nowrap">
                          {seen ? (
                            fmtDateTime(seen)
                          ) : (
                            <span className="a-muted">{pending ? `Invited ${fmtDateTime(u?.invited_at ?? m.created_at)}` : "Never"}</span>
                          )}
                        </td>
                        <td data-label="Change">
                          {me ? (
                            <span className="a-muted">Ask another admin to change your access.</span>
                          ) : (
                            <div className="a-team-actions">
                              {m.active && (
                                <form action={changeRole}>
                                  <input type="hidden" name="id" value={m.id} />
                                  <Select name="role" defaultValue={m.role} aria-label={`Role for ${m.full_name || m.email}`} disabled={lastAdmin}>
                                    {ROLES.map((r) => (
                                      <option key={r.value} value={r.value}>
                                        {r.label}
                                      </option>
                                    ))}
                                  </Select>
                                  <Button size="sm" type="submit" disabled={lastAdmin}>
                                    Change role
                                  </Button>
                                </form>
                              )}
                              {pending && m.active && (
                                <form action={resendInvite}>
                                  <input type="hidden" name="id" value={m.id} />
                                  <Button size="sm" variant="ghost" type="submit">
                                    Resend invite
                                  </Button>
                                </form>
                              )}
                              {pending ? (
                                <ConfirmForm
                                  action={cancelInvite}
                                  fields={{ id: m.id }}
                                  label="Withdraw invite"
                                  confirm={`Withdraw the invite for ${m.email}? The link in their email will stop working.`}
                                />
                              ) : m.active ? (
                                !lastAdmin && (
                                  <ConfirmForm
                                    action={setActive}
                                    fields={{ id: m.id, active: "false" }}
                                    label="Deactivate"
                                    confirm={`Deactivate ${m.full_name || m.email}? They will lose access to the admin immediately.`}
                                  />
                                )
                              ) : (
                                <form action={setActive}>
                                  <input type="hidden" name="id" value={m.id} />
                                  <input type="hidden" name="active" value="true" />
                                  <Button size="sm" type="submit">
                                    Reactivate
                                  </Button>
                                </form>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
