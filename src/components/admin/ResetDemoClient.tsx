// @ts-nocheck
"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { RESET_DEMO_CONFIRMATION, isResetDemoConfirmationValid } from "@/lib/demo-mode";
import type { ClearDemoDataPlan } from "@/lib/clear-demo-data";
import {
  resetDemoDatabaseAction,
  type ResetDemoActionState,
} from "@/app/admin/system/reset-demo/actions";
import { DemoEnvironmentBadge } from "@/components/admin/DemoEnvironmentBadge";

type Props = {
  initialPlan: ClearDemoDataPlan | null;
};

const COUNT_LABELS: Record<keyof ClearDemoDataPlan["counts"], string> = {
  paymentChecks: "צ׳קים לתשלומים",
  payments: "קליטות תשלום",
  orderEditRequests: "בקשות עריכה",
  orders: "הזמנות",
  receiptControls: "בקרת קבלות",
  customerBalanceOverrides: "סטטוס יתרות",
  customers: "לקוחות",
  excelImportRows: "שורות Excel",
  excelImportFiles: "קבצי Excel",
  manualImportRows: "שורות ייבוא",
  manualImports: "ייבוא ידני",
  userNotifications: "התראות",
  auditLogs: "יומן פעילות",
  legacyRawRows: "legacy/raw",
  employeeUsers: "עובדים",
};

export function ResetDemoClient({ initialPlan }: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState(initialPlan);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<ResetDemoActionState | null>(null);
  const [isPending, startTransition] = useTransition();
  const canSubmit = isResetDemoConfirmationValid(typed) && !isPending;

  const totalRows = useMemo(() => {
    if (!plan) return 0;
    return Object.values(plan.counts).reduce((sum, n) => sum + n, 0);
  }, [plan]);

  function submitReset() {
    startTransition(async () => {
      const res = await resetDemoDatabaseAction(typed);
      setResult(res);
      if (res.ok) {
        setPlan(res.plan);
        setConfirmOpen(false);
        setTyped("");
        router.refresh();
      }
    });
  }

  return (
    <div className="adm-source-page clear-demo-page" dir="rtl">
      <div className="adm-source-head">
        <div>
          <h1>
            איפוס סביבת DEMO <DemoEnvironmentBadge compact />
          </h1>
          <p>
            מוחק שינויים שנעשו בדמו ומשחזר נתוני seed מקוריים (לקוחות, הזמנות, תשלומים, ספקים, משימות, דוחות).
            משתמשי הדמו <code dir="ltr">admin@demo.com</code> / <code dir="ltr">employee@demo.com</code> נשמרים.
            הקלד <code dir="ltr">{RESET_DEMO_CONFIRMATION}</code> לאישור.
          </p>
        </div>
      </div>

      {plan ? (
        <section className="clear-demo-card">
          <h2>נתונים שיימחקו לפני השחזור</h2>
          <p>
            סך רשומות: <strong>{totalRows.toLocaleString("he-IL")}</strong>
          </p>
          <div className="clear-demo-grid">
            {(Object.entries(plan.counts) as Array<[keyof ClearDemoDataPlan["counts"], number]>)
              .filter(([, value]) => value > 0)
              .map(([key, value]) => (
                <div className="clear-demo-count" key={key}>
                  <span>{COUNT_LABELS[key]}</span>
                  <strong>{value.toLocaleString("he-IL")}</strong>
                </div>
              ))}
          </div>
        </section>
      ) : null}

      {result ? (
        <div className={result.ok ? "clear-demo-result clear-demo-result--ok" : "clear-demo-result clear-demo-result--err"}>
          {result.ok ? (
            <>
              <p>
                האיפוס הושלם — נמחקו שינויים וה-seed שוחזר ({new Date(result.reseededAt).toLocaleString("he-IL")}).
              </p>
              <ul>
                {result.seedSummary.map((line) => (
                  <li key={line} dir="ltr">
                    {line}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            result.error
          )}
        </div>
      ) : null}

      <div className="clear-demo-actions">
        <button type="button" className="adm-btn adm-btn--danger" onClick={() => setConfirmOpen(true)}>
          איפוס נתוני DEMO
        </button>
      </div>

      {confirmOpen ? (
        <div className="adm-oc-edit-request-backdrop" role="presentation" onClick={() => !isPending && setConfirmOpen(false)}>
          <div className="payment-nav-confirm-modal clear-demo-confirm" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h4>איפוס סביבת DEMO</h4>
            <p>כל שינויי הדמו יימחקו ונתוני ההדגמה המקוריים יוחזרו.</p>
            <label className="clear-demo-confirm-label">
              הקלד:
              <code>{RESET_DEMO_CONFIRMATION}</code>
              <input value={typed} onChange={(e) => setTyped(e.target.value)} dir="ltr" autoFocus disabled={isPending} />
            </label>
            <div className="payment-nav-confirm-actions">
              <button type="button" className="adm-btn adm-btn--ghost adm-btn--dense" disabled={isPending} onClick={() => setConfirmOpen(false)}>
                ביטול
              </button>
              <button type="button" className="adm-btn adm-btn--danger adm-btn--dense" disabled={!canSubmit} onClick={submitReset}>
                {isPending ? "מאפס…" : "איפוס DEMO"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
