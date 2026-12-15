import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { CardsScreen } from "@/components/game/CardsScreen";
import { DeskScreen } from "@/components/game/DeskScreen";
import { EndScreen } from "@/components/game/EndScreen";
import { GameHeader } from "@/components/game/GameHeader";
import { GateScreen } from "@/components/game/GateScreen";
import { ScrollDialog } from "@/components/game/ScrollDialog";
import { ROLES } from "@/lib/game/content";
import {
  PREVIEW_CHANNEL,
  PREVIEW_CLUE_TEXT,
  PREVIEW_RESULT,
  isPreviewScreen,
  isPreviewState,
  previewView,
  type PreviewScreen,
  type PreviewState,
} from "@/lib/preview-sample";

type Search = { man?: PreviewScreen; giay?: number; tong?: number };

// One game screen filled with sample content. The /xem-thu panel shows several of these in
// device-sized frames and drives them all over a BroadcastChannel.
export const Route = createFileRoute("/xem-thu/khung")({
  validateSearch: (search: Record<string, unknown>): Search => {
    const out: Search = {};
    const man = search["man"];
    const giay = Number(search["giay"]);
    const tong = Number(search["tong"]);
    if (isPreviewScreen(man)) out.man = man;
    if (Number.isFinite(giay)) out.giay = giay;
    if (Number.isFinite(tong) && tong > 0) out.tong = tong;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Khung xem thử — Phủ Hách Hòa Chi Án" },
      { name: "description", content: "Một màn chơi mẫu dùng để soát phông chữ và bố cục." },
      { property: "og:title", content: "Khung xem thử — Phủ Hách Hòa Chi Án" },
      { property: "og:description", content: "Một màn chơi mẫu dùng để soát phông chữ và bố cục." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PreviewFrame,
});

type Detail = { title: string; tag: string; body: ReactNode };

const SAMPLE_DETAIL: Detail = {
  title: "Vật chứng B — Mảnh lụa mẫu",
  tag: "[Hành tung / Vật chứng của bạn]",
  body: <p>{PREVIEW_CLUE_TEXT}</p>,
};

function PreviewFrame() {
  const search = Route.useSearch();
  const [state, setState] = useState<PreviewState>(() => {
    const max = search.tong ?? 90;
    return {
      screen: search.man ?? "desk",
      max,
      sec: Math.max(0, Math.min(max, search.giay ?? max)),
    };
  });
  const [detail, setDetail] = useState<Detail | null>(
    state.screen === "clue" ? SAMPLE_DETAIL : null,
  );

  useEffect(() => {
    const channel = new BroadcastChannel(PREVIEW_CHANNEL);
    channel.onmessage = (event: MessageEvent<unknown>) => {
      if (!isPreviewState(event.data)) return;
      setState(event.data);
    };
    // Ask the panel for its current settings in case they changed while this frame loaded.
    channel.postMessage("hello");
    return () => channel.close();
  }, []);

  // The "reading evidence" screen is the desk with a sample sheet already open.
  const screen = state.screen;
  useEffect(() => {
    setDetail(screen === "clue" ? SAMPLE_DETAIL : null);
  }, [screen]);

  const playing = state.screen === "desk" || state.screen === "clue";
  const view = previewView(state.max);
  const question = view.question;
  const role = ROLES.find((r) => r.roleId === view.roleId);
  const noop = () => {};

  return (
    <div
      className={`flex flex-col ${
        playing ? "h-dvh overflow-hidden" : "min-h-dvh lg:h-dvh lg:overflow-hidden"
      }`}
    >
      <GameHeader
        guestName={state.screen === "gate" ? null : view.guestName}
        timer={
          playing && question
            ? { sec: state.sec, max: state.max, label: question.stepLabel }
            : null
        }
        onRules={noop}
        onLeaderboard={noop}
      />

      {state.screen === "gate" ? (
        <GateScreen initialName="" onStart={noop} onLeaderboard={noop} />
      ) : null}

      {state.screen === "cards" ? (
        <CardsScreen pending={false} error={null} retryAt={null} onEnter={noop} />
      ) : null}

      {playing && question && role ? (
        <DeskScreen
          view={view}
          question={question}
          role={role}
          paused={false}
          pending={false}
          error={null}
          onAnswer={noop}
          onTrap={noop}
          onOpenTimeline={() =>
            setDetail({
              title: "Biên Bản Mẫu",
              tag: "Hồ sơ chung hiện trường",
              body: <p>{PREVIEW_CLUE_TEXT}</p>,
            })
          }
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
              body: <p className="italic">“{npc.npcStatement}”</p>,
            })
          }
        />
      ) : null}

      {state.screen === "end" ? (
        <EndScreen result={PREVIEW_RESULT} onLeaderboard={noop} onPlayAgain={noop} />
      ) : null}

      <ScrollDialog
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={detail?.title ?? ""}
        tag={detail?.tag}
        timer={playing ? { sec: state.sec, urgent: state.sec <= 5 } : null}
      >
        {detail?.body}
      </ScrollDialog>
    </div>
  );
}
