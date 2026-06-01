import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/demo-mode";
import { ResetDemoClient } from "@/components/admin/ResetDemoClient";
import { getResetDemoPlanAction } from "./actions";

export default async function ResetDemoPage() {
  if (!isDemoMode()) {
    redirect("/admin");
  }

  const plan = await getResetDemoPlanAction();

  return <ResetDemoClient initialPlan={plan} />;
}
