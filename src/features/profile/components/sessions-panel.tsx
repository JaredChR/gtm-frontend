"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MonitorSmartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { routes } from "@/config/routes";
import { useNow } from "@/lib/use-now";
import { useAuth } from "@/providers/auth-provider";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Skeleton } from "@/shared/ui/feedback";
import { profileErrorText } from "../lib/profile-errors";
import { profileService, type SesionActivaApiDto } from "../lib/profile-service";
import { formatRelative, formatSessionDate, sortSessions } from "../lib/session-time";

const VISIBLE_SESSIONS = 5;
const LIST_ID = "profile-sessions-list";

type PendingAction =
  | { kind: "one"; session: SesionActivaApiDto }
  | { kind: "others"; ids: number[] }
  | { kind: "all" };

export function SessionsPanel() {
  const { t, tf, locale } = useLanguage();
  const { logout } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const now = useNow();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "danger"; text: string } | null>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const [focusNotice, setFocusNotice] = useState(0);

  const sessionsQuery = useQuery({
    queryKey: ["sesiones"],
    queryFn: () => profileService.listSessions(),
  });
  const sessions = useMemo(() => sortSessions(sessionsQuery.data ?? []), [sessionsQuery.data]);
  const otherIds = sessions.filter((session) => !session.actual).map((session) => session.id);
  const visible = expanded ? sessions : sessions.slice(0, VISIBLE_SESSIONS);

  const signOutHere = async () => {
    await logout("closed");
    router.replace(routes.public.login);
  };

  const mutation = useMutation({
    mutationFn: async (action: PendingAction) => {
      if (action.kind === "one") return profileService.revokeSession(action.session.id);
      if (action.kind === "others") return profileService.revokeSessions(action.ids);
      return profileService.revokeAllSessions();
    },
    onSuccess: async (_data, action) => {
      setPending(null);
      if (action.kind === "all" || (action.kind === "one" && action.session.actual)) {
        await signOutHere();
        return;
      }
      setNotice({
        tone: "success",
        text: t(action.kind === "one" ? "profileViewSessionsClosedOne" : "profileViewSessionsClosedOthers"),
      });
      await queryClient.invalidateQueries({ queryKey: ["sesiones"] });
      setFocusNotice((value) => value + 1);
    },
    onError: async (error) => {
      setPending(null);
      setNotice({ tone: "danger", text: profileErrorText(error, t, t("profileViewSessionsCloseError")) });
      await queryClient.invalidateQueries({ queryKey: ["sesiones"] });
      setFocusNotice((value) => value + 1);
    },
  });

  // El botón pulsado puede desaparecer con la lista actualizada (la fila o
  // «Cerrar las demás»): el foco pasa al aviso en lugar de perderse en <body>.
  useEffect(() => {
    if (focusNotice > 0) noticeRef.current?.focus();
  }, [focusNotice]);

  const dialog = pending ? dialogCopy(pending, t, tf) : null;

  if (sessionsQuery.isPending) {
    return (
      <div aria-busy="true" className="divide-y divide-rule rounded-xl border border-border bg-surface">
        {[0, 1].map((i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-5 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sessionsQuery.isError) {
    return (
      <InlineAlert
        tone="danger"
        action={
          <Button variant="outline" onClick={() => sessionsQuery.refetch()}>
            {t("profileViewRetry")}
          </Button>
        }
      >
        {t("profileViewSessionsError")}
      </InlineAlert>
    );
  }

  return (
    <div className="space-y-4">
      {sessions.length === 0 ? (
        <p className="text-sm text-muted">{t("profileViewSessionsEmpty")}</p>
      ) : (
        <ul
          id={LIST_ID}
          aria-label={t("profileViewSessionsListLabel")}
          className="divide-y divide-rule rounded-xl border border-border bg-surface"
        >
          {visible.map((session) => {
            const started = formatSessionDate(session.creadaEn, locale);
            return (
              <li key={session.id} className="flex items-center gap-3 py-2 pl-4 pr-2">
                <MonitorSmartphone aria-hidden className="hidden size-5 shrink-0 text-subtle sm:block" />
                <div className="min-w-0 flex-1 py-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                    <span>
                      {now
                        ? tf("profileViewSessionsStarted", { when: formatRelative(session.creadaEn, now, locale) })
                        : started}
                    </span>
                    {session.actual ? <Badge variant="accent">{t("profileViewSessionsThisDevice")}</Badge> : null}
                  </p>
                  <p className="mt-0.5 text-xs text-muted tabular-nums">
                    <time dateTime={session.creadaEn} className="block sm:inline">
                      {started}
                    </time>
                    {now ? (
                      <>
                        <span aria-hidden className="hidden sm:inline">
                          {" · "}
                        </span>
                        <time
                          dateTime={session.expiraEn}
                          title={formatSessionDate(session.expiraEn, locale)}
                          className="block sm:inline"
                        >
                          {tf("profileViewSessionsExpires", { when: formatRelative(session.expiraEn, now, locale) })}
                        </time>
                      </>
                    ) : null}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="shrink-0 px-3"
                  aria-label={
                    session.actual ? undefined : tf("profileViewSessionsCloseLabel", { date: started })
                  }
                  onClick={() => setPending({ kind: "one", session })}
                >
                  {session.actual ? t("profileViewSessionsCloseHere") : t("profileViewSessionsClose")}
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {sessions.length > VISIBLE_SESSIONS ? (
        <Button
          variant="ghost"
          className="-ml-2 px-2 text-accent-strong"
          aria-expanded={expanded}
          aria-controls={LIST_ID}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded
            ? t("profileViewSessionsShowLess")
            : tf("profileViewSessionsShowAll", { count: sessions.length })}
        </Button>
      ) : null}

      {notice ? (
        <div ref={noticeRef} tabIndex={-1} className="rounded-lg focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          <InlineAlert tone={notice.tone}>{notice.text}</InlineAlert>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {otherIds.length > 0 ? (
          <Button variant="outline" onClick={() => setPending({ kind: "others", ids: otherIds })}>
            {t("profileViewSessionsCloseOthers")}
          </Button>
        ) : null}
        <Button variant="ghost" className="text-danger" onClick={() => setPending({ kind: "all" })}>
          {t("profileViewSessionsCloseAll")}
        </Button>
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={dialog?.title ?? ""}
        description={dialog?.description ?? ""}
        confirmLabel={mutation.isPending ? t("profileViewSessionsClosing") : (dialog?.confirm ?? "")}
        cancelLabel={t("profileViewCancel")}
        closeLabel={t("profileViewClose")}
        busy={mutation.isPending}
        onCancel={() => {
          if (!mutation.isPending) setPending(null);
        }}
        onConfirm={() => {
          if (pending) {
            setNotice(null);
            mutation.mutate(pending);
          }
        }}
      />
    </div>
  );
}

function dialogCopy(
  action: PendingAction,
  t: (key: string) => string,
  tf: (key: string, values: Record<string, string | number>) => string,
) {
  if (action.kind === "others") {
    return {
      title: t("profileViewSessionsConfirmOthersTitle"),
      description: tf("profileViewSessionsConfirmOthersDescription", { count: action.ids.length }),
      confirm: t("profileViewSessionsConfirmCloseOthers"),
    };
  }
  if (action.kind === "all") {
    return {
      title: t("profileViewSessionsConfirmAllTitle"),
      description: t("profileViewSessionsConfirmAllDescription"),
      confirm: t("profileViewSessionsConfirmCloseAll"),
    };
  }
  return action.session.actual
    ? {
        title: t("profileViewSessionsConfirmCurrentTitle"),
        description: t("profileViewSessionsConfirmCurrentDescription"),
        confirm: t("profileViewSessionsConfirmClose"),
      }
    : {
        title: t("profileViewSessionsConfirmOneTitle"),
        description: t("profileViewSessionsConfirmOneDescription"),
        confirm: t("profileViewSessionsConfirmClose"),
      };
}
