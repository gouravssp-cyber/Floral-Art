import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSavedAddresses } from "@/lib/addresses";
import { auth } from "@/lib/auth";
import { isStaff, staffHome } from "@/lib/roles";
import { getSettings } from "@/lib/settings";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Fcheckout");
  if (isStaff(session.user.role)) redirect(`${staffHome(session.user.role)}?notice=staff-no-shopping`);
  const [{ codEnabled, codMaxOrder }, saved] = await Promise.all([getSettings(["codEnabled", "codMaxOrder"]), getSavedAddresses(session.user.id)]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-4xl text-primary">Checkout</h1>
      <CheckoutForm
        user={{ name: session.user.name ?? "", email: session.user.email ?? "" }}
        saved={saved}
        cod={{ enabled: codEnabled === "1" && !session.user.wholesaleApproved, maxOrder: Number(codMaxOrder) * 100 }}
      />
    </div>
  );
}
