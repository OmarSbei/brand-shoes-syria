"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "@/app/admin/actions";
import { AdminLangProvider, useAdminLang } from "@/components/admin/admin-lang";
import { IconBag } from "@/components/icons";

export function AdminLoginView({ next }: { next: string }) {
  return (
    <AdminLangProvider>
      <LoginScreen next={next} />
    </AdminLangProvider>
  );
}

function GlobeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

function LoginScreen({ next }: { next: string }) {
  const { lang, dir, toggle, t } = useAdminLang();
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <div dir={dir} lang={lang} style={lang === "ar" ? { fontFamily: "var(--font-ar)" } : undefined}>
      <div className="grid min-h-[80vh] lg:grid-cols-2">
        <div className="relative hidden overflow-hidden bg-ink text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(70% 90% at 80% 10%, color-mix(in srgb, var(--accent) 40%, transparent), transparent 60%)",
            }}
          />
          <div className="relative flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-[#1a1408]">
              <IconBag className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold tracking-[0.16em]" dir="ltr">
                BRAND SHOES SYRIA
              </p>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-accent">براند شوز · ADMIN</p>
            </div>
          </div>
          <div className="relative">
            <p className="display text-4xl xl:text-5xl">{t("STORE CONTROL PANEL.")}</p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
              {t("Manage products, photos, inventory, orders and website content. Changes appear on the public store immediately.")}
            </p>
          </div>
          <p className="relative text-xs text-white/50">{t("Authorised access only.")}</p>
        </div>

        <div className="flex items-center justify-center px-5 py-14">
          <div className="w-full max-w-sm">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow">ADMIN</p>
              <button
                type="button"
                onClick={toggle}
                aria-label={t("Admin language")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-bold text-ink transition-colors hover:border-ink"
              >
                <GlobeIcon className="h-4 w-4" />
                {lang === "ar" ? "English" : "العربية"}
              </button>
            </div>
            <h1 className="display mt-2 text-3xl sm:text-4xl">{t("Sign in")}</h1>
            <p className="mt-2 text-sm text-muted">{t("Enter your admin username or email and your password.")}</p>

            <form action={formAction} className="mt-7 space-y-4" key={next}>
              <input type="hidden" name="next" value={next} />
              <div>
                <label className="label" htmlFor="identifier">
                  {t("Username or email")}
                </label>
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  required
                  autoFocus
                  className="input"
                  placeholder="admin"
                  dir="ltr"
                />
              </div>
              <div>
                <label className="label" htmlFor="password">
                  {t("Password")}
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="input"
                  placeholder="••••••••••"
                />
              </div>

              {state.error ? (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400"
                >
                  {state.error}
                </p>
              ) : null}

              <button type="submit" disabled={pending} className="btn btn-primary w-full">
                {pending ? t("Signing in...") : t("Sign in")}
              </button>
              <p className="text-center text-[11px] text-muted">
                {t("Protected area. Repeated failed attempts are temporarily blocked.")}
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
