"use client";

import { useState } from "react";
import { changePasswordAction } from "@/app/admin/actions";
import { useAdminLang } from "@/components/admin/admin-lang";
import { StatusMessage } from "@/components/admin/ui";

type Status = { type: "ok" | "error"; text: string } | null;

export function SettingsManager({
  admin,
  storageMode,
  databaseMode,
}: {
  admin: { username: string; email: string };
  storageMode: string;
  databaseMode: string;
}) {
  const { t } = useAdminLang();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    if (next !== confirm) {
      setStatus({ type: "error", text: t("The new password and confirmation do not match.") });
      return;
    }
    setSaving(true);
    const res = await changePasswordAction(current, next);
    setSaving(false);
    if (res.ok) {
      setStatus({ type: "ok", text: t("Password changed. Use the new password at your next sign-in.") });
      setCurrent("");
      setNext("");
      setConfirm("");
    } else {
      setStatus({ type: "error", text: t(res.error) });
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="card p-5 md:p-6">
        <h2 className="text-base font-extrabold">{t("Admin account")}</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t("Username")}</dt>
            <dd className="font-bold">{admin.username}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">{t("Email")}</dt>
            <dd className="font-bold" dir="ltr">
              {admin.email}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-line pt-3">
            <dt className="text-muted">{t("Sessions")}</dt>
            <dd className="text-end font-semibold">{t("Expire automatically after 8 hours")}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          {t("Admin accounts are created on the server. To add another admin or reset a password from the terminal, run")}{" "}
          <code className="rounded bg-bg px-1.5 py-0.5" dir="ltr">
            npm run create-admin
          </code>
          .
        </p>
      </section>

      <section className="card p-5 md:p-6">
        <h2 className="text-base font-extrabold">{t("Change password")}</h2>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <label className="label" htmlFor="pw-current">
              {t("Current password")}
            </label>
            <input
              id="pw-current"
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              className="input admin-input"
              autoComplete="current-password"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="pw-new">
              {t("New password (at least 10 characters)")}
            </label>
            <input
              id="pw-new"
              type="password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              className="input admin-input"
              autoComplete="new-password"
              minLength={10}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="pw-confirm">
              {t("Confirm new password")}
            </label>
            <input
              id="pw-confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input admin-input"
              autoComplete="new-password"
              minLength={10}
              required
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
              {saving ? t("Saving...") : t("Change password")}
            </button>
            <StatusMessage status={status} />
          </div>
        </form>
      </section>

      <section className="card p-5 md:p-6 xl:col-span-2">
        <h2 className="text-base font-extrabold">{t("System")}</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-xl border border-line p-4">
            <dt className="text-xs text-muted">{t("Database")}</dt>
            <dd className="mt-1 font-bold">{t(databaseMode)}</dd>
          </div>
          <div className="rounded-xl border border-line p-4">
            <dt className="text-xs text-muted">{t("Image storage")}</dt>
            <dd className="mt-1 font-bold">{t(storageMode)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          {t("Secrets (database URL, session secret, storage keys) are set in environment variables on the server and are never shown in this panel.")}
        </p>
      </section>
    </div>
  );
}
