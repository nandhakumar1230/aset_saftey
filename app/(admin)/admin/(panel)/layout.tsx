import { after } from "next/server";
import { eq } from "drizzle-orm";
import { Shell } from "@/components/admin/Shell";
import { SetupNeeded } from "@/components/admin/SetupNeeded";
import { requireStaff } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/actions";
import { isDbConfigured } from "@/lib/db/env";
import { db, profiles, toMySqlDateTime } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

/** Every signed-in admin screen: checks the staff member, then the sidebar shell. */
export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  if (!isDbConfigured()) return <SetupNeeded />;
  const staff = await requireStaff();
  // "Last seen" on the Team page (throttled to keep it light), recorded after the response.
  after(async () => {
    try {
      await db
        .update(profiles)
        .set({ lastSeenAt: toMySqlDateTime() })
        .where(eq(profiles.id, staff.id));
    } catch {}
  });

  return (
    <Shell staff={staff} signOut={signOut} siteUrl={SITE_URL}>
      {children}
    </Shell>
  );
}
