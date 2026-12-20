import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CardsScreen } from "@/components/game/CardsScreen";
import { BackgroundMusic } from "@/components/game/BackgroundMusic";
import { DeskScreen } from "@/components/game/DeskScreen";
import { EndScreen } from "@/components/game/EndScreen";
import { GameHeader } from "@/components/game/GameHeader";
import { GateScreen } from "@/components/game/GateScreen";
import { LeaderboardDialog } from "@/components/game/LeaderboardDialog";
import { ScrollDialog } from "@/components/game/ScrollDialog";
import { answerQuestion, getGameState, inspectTrap, startGame } from "@/lib/game.functions";
import shareCover from "@/assets/share-cover.jpg.asset.json";
import { getSiteOrigin } from "@/lib/site.functions";
import { mediaUrl } from "@/lib/media";
import {
  CASE_BACKGROUND,
  CASE_SETTING,
  CORONER_REPORT,
  ROLES,
  TIMELINE,
  TRAP_TITLES,
  type GameView,
} from "@/lib/game/content";

const TITLE = "Huyết Án Đêm Vọng Nguyệt — Game trinh thám cung đình";
const DESCRIPTION =
  "Rút một lệnh bài ẩn phe, soi 8 vật chứng mật và vượt 5 câu lớn lồng 5 câu sinh tồn để phá án Thái Hậu băng hà đêm Trung Thu.";

export const Route = createFileRoute("/")({
  // The share image needs an absolute URL; a failed lookup just leaves the image out.
  loader: async () => {
    try {
      return await getSiteOrigin();
    } catch {
      return { origin: null };
    }
  },
  head: ({ loaderData }) => {
    const cover = mediaUrl(shareCover);
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(cover
          ? [
              { property: "og:image", content: cover },
              { property: "og:image:width", content: "1200" },
              { property: "og:image:height", content: "630" },
              { name: "twitter:image", content: cover },
            ]
          : []),
      ],
    };
  },
  component: Index,
});

const TOKEN_KEY = "vongnguyet_guest_token";
const NAME_KEY = "vongnguyet_guest_name";
const SESSION_KEY = "vongnguyet_session_id";
const CONNECTION_ERROR = "Mất kết nối với mật thất. Vui lòng thử lại.";

type Screen = "boot" | "gate" | "cards" | "desk" | "end";
type Live = { view: GameView; seq: number; startAt: number; endAt: number };
type Detail = { title: string; tag?: string; body: ReactNode };

function Index() {
  const queryClient = useQueryClient();
  const [screen, setScreen] = useState<Screen>("boot");
  const [guestToken, setGuestToken] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [live, setLive] = useState<Live | null>(null);
  const [now, setNow] = useState(0);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [boardOpen, setBoardOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const seqRef = useRef(0);
  const firedSeq = useRef(-1);

  const startFn = useServerFn(startGame);
  const stateFn = useServerFn(getGameState);
  const answerFn = useServerFn(answerQuestion);
  const trapFn = useServerFn(inspectTrap);

  /** Every server reply replaces the whole view and restarts the local clock from it. */
  const applyView = useCallback(
    (view: GameView | null) => {
      setError(null);
      if (!view) {
        window.localStorage.removeItem(SESSION_KEY);
        setLive(null);
        setScreen("gate");
        return;
      }
      window.localStorage.setItem(SESSION_KEY, view.sessionId);
      seqRef.current += 1;
      const start = performance.now() + view.startsInMs;
      setNow(performance.now());
      setLive({ view, seq: seqRef.current, startAt: start, endAt: start + view.remainingMs });
      if (view.result) {
        setDetail(null);
        setScreen("end");
        void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      } else {
        setScreen("desk");
      }
    },
    [queryClient],
  );

  const resume = useMutation({
    mutationFn: (v: { sessionId: string; guestToken: string }) => stateFn({ data: v }),
    onSuccess: applyView,
    // A failed request does not mean the saved session has disappeared.
    onError: () => setError(CONNECTION_ERROR),
  });

  const start = useMutation({
    mutationFn: (roleId: number) =>
      startFn({ data: { guestToken: guestToken ?? "", guestName, roleId } }),
    onSuccess: (res) => {
      if (res.ok) {
        setRetryAt(null);
        applyView(res.view);
      } else {
        setError(null);
        setRetryAt(Date.now() + res.retryAfterSec * 1000);
      }
    },
    onError: () => setError(CONNECTION_ERROR),
  });

  const answer = useMutation({
    mutationFn: (v: { questionId: string; optionIndex: number | null }) =>
      answerFn({
        data: { sessionId: live?.view.sessionId ?? "", guestToken: guestToken ?? "", ...v },
      }),
    onSuccess: applyView,
    onError: () => {
      setError(CONNECTION_ERROR);
      // Let the expired clock report itself again once the connection is back.
      window.setTimeout(() => {
        firedSeq.current = -1;
      }, 2000);
    },
  });

  const trap = useMutation({
    mutationFn: (trapId: number) =>
      trapFn({
        data: { sessionId: live?.view.sessionId ?? "", guestToken: guestToken ?? "", trapId },
      }),
    onSuccess: (view, trapId) => {
      applyView(view);
      const note = view?.trapNotes.find((n) => n.id === trapId);
      if (view && !view.result && note) {
        setDetail({
          title: TRAP_TITLES[trapId] ?? "Mật thư",
          tag: "Vật phẩm chưa qua kiểm chứng Ngỗ tác",
          body: <p className="italic">{note.text}</p>,
        });
      }
    },
    onError: () => setError(CONNECTION_ERROR),
  });

  // Guest identity lives in this browser only: no account, no password.
  const resumeSession = resume.mutate;
  useEffect(() => {
    let token = window.localStorage.getItem(TOKEN_KEY);
    if (!token || !/^[A-Za-z0-9_-]{8,64}$/.test(token)) {
      token = `g_${crypto.randomUUID().replace(/-/g, "")}`;
      window.localStorage.setItem(TOKEN_KEY, token);
    }
    setGuestToken(token);
    setGuestName(window.localStorage.getItem(NAME_KEY) ?? "");
    const sessionId = window.localStorage.getItem(SESSION_KEY);
    if (sessionId) resumeSession({ sessionId, guestToken: token });
    else setScreen("gate");
  }, [resumeSession]);

  const question = screen === "desk" ? (live?.view.question ?? null) : null;

  useEffect(() => {
    if (!question) return;
    const id = window.setInterval(() => setNow(performance.now()), 200);
    return () => window.clearInterval(id);
  }, [question]);

  const submitAnswer = answer.mutate;
  const answering = answer.isPending;
  useEffect(() => {
    if (!live || !question || answering) return;
    if (now >= live.endAt && firedSeq.current !== live.seq) {
      firedSeq.current = live.seq;
      submitAnswer({ questionId: question.id, optionIndex: null });
    }
  }, [now, live, question, answering, submitAnswer]);

  const paused = !!live && live.view.injured && now < live.startAt;
  const remainingSec =
    live && question
      ? now < live.startAt
        ? question.timer
        : Math.max(0, Math.min(question.timer, Math.ceil((live.endAt - now) / 1000)))
      : 0;

  const role = live ? ROLES.find((r) => r.roleId === live.view.roleId) : undefined;
  const fallbackName = guestToken ? `Khach_${guestToken.slice(-4).toUpperCase()}` : null;
  const shownName =
    screen === "gate" || screen === "boot"
      ? null
      : (live?.view.guestName ?? (guestName || fallbackName));

  const openRules = () =>
    setDetail({
      title: "Luật Án — Huyết Án Đêm Vọng Nguyệt",
      tag: "Chế độ Chơi Đơn",
      body: (
        <ul className="list-disc space-y-2 pl-4 text-sm">
          <li>
            Chọn 1 trong 6 lệnh bài nhân vật; 5 nhân vật còn lại thành nhân chứng Ngọc Bội. Phe ẩn
            giữ kín hoàn toàn.
          </li>
          <li>
            Vượt qua 5 Câu Lớn (90s/câu) lồng ghép 5 Câu Nhỏ sinh tồn (15s/câu trong ván mới).
          </li>
          <li>
            Câu 2 và Câu 4 cưỡng chế một đáp án ngẫu nhiên mỗi ván, áp dụng cho mọi nhân vật
            và giữ nguyên khi tải lại. Đáp án khác vô hiệu; hết giờ mật lệnh tự thi hành.
          </li>
          <li>
            Kết quả được chốt một lần mỗi câu, không đổi khi tải lại, bạn vẫn phải sống sót, phá án
            đúng và đủ điểm mới thắng.
          </li>
          <li>
            Chọn sai bẫy tử vong ở Câu Nhỏ hoặc hết giờ câu nhỏ sẽ kết thúc màn chơi ngay lập tức.
          </li>
          <li>Đồng hồ vẫn chạy khi bạn soi vật chứng; đáp án đã đóng triện không thể chọn lại.</li>
          <li>Mỗi người chơi chỉ mở được một phiên điều tra mới sau mỗi 30 giây.</li>
          <li>
            Cần đạt tối thiểu <strong>60 / 100 điểm</strong>, sống sót qua Câu 5.1 và chọn đúng
            trùm cuối để thắng.
          </li>
          <li>
            Điểm được chuẩn hóa trong khoảng 0–100. Hạng S: 90–100; hạng A: 75–89; hạng B:
            60–74.
          </li>
        </ul>
      ),
    });

  const openTimeline = () =>
    setDetail({
      title: "Biên Bản Ngỗ Tác & Timeline Đêm Trung Thu",
      tag: "Hồ sơ chung hiện trường",
      body: (
        <>
          <section className="space-y-2 border border-wood/45 bg-silk p-3.5 text-sm leading-relaxed">
            <p className="font-subtitle text-[11px] font-bold uppercase tracking-wider text-vermilion">
              {CASE_SETTING}
            </p>
            <h3 className="font-display text-xl font-bold text-ink">Hồ sơ vụ án</h3>
            <p>{CASE_BACKGROUND}</p>
          </section>
          <div className="border border-wood/55 bg-silk-aged p-3.5 text-sm leading-relaxed">
            <strong className="text-vermilion">Biên bản khám nghiệm tử thi:</strong> {CORONER_REPORT}
          </div>
          <ul className="space-y-2">
            {TIMELINE.map((t) => (
              <li key={t.time} className="flex gap-3 border border-wood/30 bg-silk-aged/65 p-2.5">
                <span className="w-12 shrink-0 font-mono text-xs font-bold text-vermilion">
                  {t.time}
                </span>
                <span className="text-sm">{t.text}</span>
              </li>
            ))}
          </ul>
        </>
      ),
    });

  return (
    <div
      className={`flex flex-col ${
        // The desk fills the screen exactly so the clock and the confirm bar never scroll away.
        screen === "desk" ? "h-dvh overflow-hidden" : "min-h-dvh lg:h-dvh lg:overflow-hidden"
      }`}
    >
      <GameHeader
        musicControl={<BackgroundMusic />}
        guestName={shownName}
        timer={
          question ? { sec: remainingSec, max: question.timer, label: question.stepLabel } : null
        }
        onRules={openRules}
        onLeaderboard={() => setBoardOpen(true)}
      />

      {screen === "boot" ? (
        <main className="flex flex-1 items-center justify-center p-6">
          {error ? (
            <div className="max-w-md space-y-4 text-center">
              <p role="alert" className="font-serif text-sm text-mist">
                {error} Lượt chơi đã lưu vẫn được giữ nguyên.
              </p>
              <button
                type="button"
                disabled={resume.isPending}
                onClick={() => {
                  const sessionId = window.localStorage.getItem(SESSION_KEY);
                  if (sessionId && guestToken) {
                    setError(null);
                    resume.mutate({ sessionId, guestToken });
                  }
                }}
                className="bg-vermilion px-5 py-3 text-sm font-bold text-silk disabled:opacity-50"
              >
                Thử lại lượt đang chơi
              </button>
            </div>
          ) : (
            <p role="status" className="font-serif text-sm italic text-mist">
              Đang mở hồ sơ mật…
            </p>
          )}
        </main>
      ) : null}

      {screen === "gate" ? (
        <GateScreen
          initialName={guestName}
          onLeaderboard={() => setBoardOpen(true)}
          onStart={(name) => {
            setGuestName(name);
            window.localStorage.setItem(NAME_KEY, name);
            setError(null);
            setScreen("cards");
          }}
        />
      ) : null}

      {screen === "cards" ? (
        <CardsScreen
          pending={start.isPending}
          error={error}
          retryAt={retryAt}
          onEnter={(roleId) => start.mutate(roleId)}
        />
      ) : null}

      {screen === "desk" && live && question && role ? (
        <DeskScreen
          view={live.view}
          question={question}
          role={role}
          paused={paused}
          pending={answer.isPending || trap.isPending}
          error={error}
          onAnswer={(optionIndex) => answer.mutate({ questionId: question.id, optionIndex })}
          onTrap={(trapId) => trap.mutate(trapId)}
          onOpenTimeline={openTimeline}
          onOpenClue={(clue) =>
            setDetail({
              title: `Vật chứng ${clue.id} — ${clue.title}`,
              tag: clue.isMine ? "[Hành tung / Vật chứng của bạn]" : "Hồ sơ vật chứng mật",
              body: <p>{clue.text}</p>,
            })
          }
          onOpenNpc={(npc) =>
            setDetail({
              title: npc.title,
              tag: "Nhân chứng Ngọc Bội",
              body: (
                <>
                  <div className="border border-wood/40 bg-silk-aged/70 p-3.5">
                    <div className="mb-1 text-xs font-bold text-vermilion">
                      Lời khai công khai tại Câu 2
                    </div>
                    <p className="italic">“{npc.npcStatement}”</p>
                  </div>
                  <div className="border border-wood/30 bg-silk p-3.5">
                    <div className="mb-1 text-xs font-bold text-sepia">
                      Thái độ &amp; Dấu hiệu bất thường
                    </div>
                    <p>{npc.npcNote}</p>
                  </div>
                </>
              ),
            })
          }
        />
      ) : null}

      {screen === "end" && live?.view.result ? (
        <EndScreen
          result={live.view.result}
          onLeaderboard={() => setBoardOpen(true)}
          onPlayAgain={() => {
            window.localStorage.removeItem(SESSION_KEY);
            setLive(null);
            setError(null);
            setScreen("cards");
          }}
        />
      ) : null}

      <ScrollDialog
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={detail?.title ?? ""}
        tag={detail?.tag}
        timer={question && !paused ? { sec: remainingSec, urgent: remainingSec <= 5 } : null}
      >
        {detail?.body}
      </ScrollDialog>
      <LeaderboardDialog
        open={boardOpen}
        onClose={() => setBoardOpen(false)}
        guestToken={guestToken}
      />
    </div>
  );
}
