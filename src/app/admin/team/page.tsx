import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { AddMember, EditMember } from "./team-forms";

export const metadata = { title: "Team" };

export default async function TeamPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/admin");

  const team = await db.user.findMany({
    where: { role: { in: ["ADMIN", "STAFF", "SEO", "DELIVERY"] } },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true, passwordHash: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-semibold">Team</h1>
        <p className="mt-1 text-sm text-muted-foreground">People who can sign in at <strong>/admin-login</strong>. Staff accounts can&apos;t shop or place orders.</p>
      </div>
      <section className="rounded-card border border-border bg-card p-4">
        <h2 className="mb-3 font-sans font-semibold">Add a team member</h2>
        <AddMember />
      </section>
      <section className="overflow-hidden rounded-card border border-border bg-card">
        <ul className="divide-y divide-border">
          {team.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium">{u.name ?? "—"} {u.id === session.user.id && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                <p className="text-sm text-muted-foreground">{u.email} · {u.role}{u.passwordHash ? "" : " · no password set"}</p>
              </div>
              <EditMember id={u.id} role={u.role} isMe={u.id === session.user.id} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
