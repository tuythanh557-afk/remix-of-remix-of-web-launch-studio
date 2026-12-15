import { Clock, LayoutGrid, Lock, PackageOpen, ScrollText, Stamp } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  ROLES,
  TRAP_TITLES,
  type GameView,
  type PublicClue,
  type PublicQuestion,
  type PublicRole,
} from "@/lib/game/content";
import { RoleGlyph } from "./RoleArt";

type Props = {
  view: GameView;
  question: PublicQuestion;
  role: PublicRole;
  paused: boolean;
  pending: boolean;
  error: string | null;
  onAnswer: (optionIndex: number) => void;
  onTrap: (trapId: number) => void;
  onOpenClue: (clue: PublicClue) => void;
  onOpenNpc: (npc: PublicRole) => void;
  onOpenTimeline: () => void;
};

type Tab = "case" | "mat";

const TILTS = ["-1.5deg", "1deg", "-1deg", "1.5deg", "1deg", "-1.5deg", "1.2deg", "-0.8deg"];
const TRAP_ICONS = { 1: Lock, 2: PackageOpen } as const;

/** The scrolling question plus a confirm bar that never scrolls out of reach. */
function QuestionBody({
  question,
  pending,
  intro,
  onAnswer,
}: {
  question: PublicQuestion;
  pending: boolean;
  intro: ReactNode;
  onAnswer: (optionIndex: number) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const label = (idx: number) =>
    String.fromCharCode((question.type === "SUB" ? 97 : 65) + idx);

  return (
    <>
      <div className="motion-enter custom-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6 sm:py-4">
        {intro}
        <h1 className="font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
          {question.title}
        </h1>
        <p className="drop-cap mt-2 font-serif text-[15px] leading-relaxed text-ink md:text-base">
          {question.prompt}
        </p>
        {question.forcedOptionIndex !== undefined ? (
          <p role="status" className="mt-3 border border-vermilion/40 bg-silk-aged p-3 text-sm font-semibold text-vermilion">
            Mật lệnh cưỡng chế: chỉ đáp án {label(question.forcedOptionIndex)} có hiệu lực, bất kể thân phận.
            Các đáp án khác vô hiệu. Hết giờ, mật lệnh tự thi hành.
            {question.coercionConsequence === "injury"
              ? " Nếu mật lệnh đẩy bạn vào hiểm cảnh: 15% được cứu nguyên vẹn; còn lại bị thương, trừ 10 điểm nhưng vẫn tiếp tục phá án."
              : " Nếu mật lệnh gây tử vong, bạn có 15% cơ hội được cứu để tiếp tục phá án."}
          </p>
        ) : null}
        <div className="mt-4 space-y-2.5">
          {question.options.map((text, idx) => (
            <button
              key={idx}
              type="button"
              aria-pressed={selected === idx}
              disabled={pending || (question.forcedOptionIndex !== undefined && idx !== question.forcedOptionIndex)}
              onClick={() => setSelected(idx)}
              className="bamboo-option grid min-h-12 w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 p-3.5 text-left disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-jade font-mono text-sm font-bold text-gold-bright">
                {label(idx)}
              </span>
              <span className="font-serif text-sm leading-relaxed text-ink md:text-[15px]">
                {text}
                {question.forcedOptionIndex !== undefined ? (
                  <span className="mt-1 block font-subtitle text-xs font-semibold text-vermilion">
                    {idx === question.forcedOptionIndex ? "Mật lệnh bắt buộc" : "Vô hiệu"}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-1 items-center gap-3 border-t border-wood/40 bg-silk-aged px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-6">
        <span className="hidden text-xs italic text-sepia sm:block">
          Án đã hạ bút không thể hồi tố.
        </span>
        <button
          type="button"
          disabled={selected === null || pending}
          onClick={() => selected !== null && onAnswer(selected)}
          className="flex min-h-12 w-full items-center justify-center gap-2 bg-vermilion px-6 py-2.5 text-sm font-bold text-silk shadow-sm transition hover:bg-vermilion-deep disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-11 sm:w-auto"
        >
          <Stamp className="h-4 w-4" aria-hidden="true" />
          Đóng Triện Xác Nhận
        </button>
      </div>
    </>
  );
}

export function DeskScreen({
  view,
  question,
  role,
  paused,
  pending,
  error,
  onAnswer,
  onTrap,
  onOpenClue,
  onOpenNpc,
  onOpenTimeline,
}: Props) {
  const npcs = ROLES.filter((r) => r.roleId !== view.roleId);
  const unlockedCount = view.clues.filter((c) => c.unlocked).length;

  // Phones show one panel at a time; every new question brings the scroll back in front.
  const [picked, setPicked] = useState<{ questionId: string; tab: Tab }>({
    questionId: question.id,
    tab: "case",
  });
  const tab: Tab = picked.questionId === question.id ? picked.tab : "case";
  const [seenClues, setSeenClues] = useState(0);
  const hasNewClues = unlockedCount > seenClues;
  const showTab = (next: Tab) => {
    setPicked({ questionId: question.id, tab: next });
    if (next === "mat") setSeenClues(unlockedCount);
  };

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-4 p-3 sm:p-4 md:grid-cols-12 lg:p-5">
        {/* Imperial scroll: the question */}
        <div
          className={`min-h-0 flex-col md:col-span-7 md:flex ${tab === "case" ? "flex" : "hidden"}`}
        >
          <div className="scroll-roller shrink-0" />
          <div className="ruled-silk-paper flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-wood/35 bg-silk-aged/60 px-4 py-2.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-2">
                <span className="hidden shrink-0 bg-ink px-2 py-0.5 text-[10px] font-bold font-subtitle uppercase tracking-wider text-gold-bright sm:inline md:hidden lg:inline">
                  Thân phận
                </span>
                <span className="truncate font-display text-lg font-bold text-ink">
                  {role.title}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <ol
                  className="flex items-center gap-1"
                  aria-label={`Câu lớn ${view.bigIndex} trên 5`}
                >
                  {[1, 2, 3, 4, 5].map((i) => (
                    <li
                      key={i}
                      className={`flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${
                        i < view.bigIndex
                          ? "border-celadon bg-celadon text-silk"
                          : i === view.bigIndex
                            ? "border-vermilion bg-vermilion text-silk"
                            : "border-wood/50 bg-silk text-sepia"
                      }`}
                    >
                      {i}
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={onOpenTimeline}
                  aria-label="Ngỗ Tác & Giờ"
                  className="flex min-h-9 items-center gap-1.5 border border-wood/50 bg-silk px-2.5 text-xs font-bold text-ink transition hover:bg-silk-deep"
                >
                  <Clock className="h-3.5 w-3.5 text-vermilion" aria-hidden="true" />
                  <span className="hidden min-[420px]:inline md:hidden lg:inline">Ngỗ Tác &amp; Giờ</span>
                </button>
              </div>
            </div>

            {paused ? (
              <div
                role="status"
                className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center"
              >
                <span className="seal-plaque px-3.5 py-1 text-xs font-bold font-subtitle uppercase tracking-wider">
                  Biến cố bất ngờ!
                </span>
                <p className="max-w-sm font-serif text-[15px] leading-relaxed text-ink">
                  Bạn gặp biến cố bất ngờ và bị thương nhẹ, hãy tiếp tục cẩn trọng!
                </p>
              </div>
            ) : (
              <QuestionBody
                key={question.id}
                question={question}
                pending={pending}
                onAnswer={onAnswer}
                intro={
                  <>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="bg-jade px-2.5 py-0.5 text-[11px] font-bold font-subtitle uppercase tracking-wider text-gold-bright">
                          {question.stepLabel}
                        </span>
                        {question.locked ? (
                          <span className="seal-plaque px-3.5 py-1 text-[10px] font-bold font-subtitle uppercase tracking-wider">
                            [HỆ THỐNG BẮT BUỘC CHỌN]
                          </span>
                        ) : null}
                      </div>
                      <span className="font-mono text-xs font-bold text-vermilion">
                        {question.timer}s {question.type === "BIG" ? "suy luận" : "sinh tồn"}
                      </span>
                    </div>
                    {error ? (
                      <p role="alert" className="mb-2 text-sm font-semibold text-vermilion">
                        {error}
                      </p>
                    ) : null}
                  </>
                }
              />
            )}
          </div>
          <div className="scroll-roller shrink-0" />
        </div>

        {/* Bamboo mat: witnesses, evidence, sealed traps */}
        <div
          className={`bamboo-mat custom-scroll relative min-h-0 flex-col gap-5 overflow-y-auto overscroll-contain rounded-xl p-4 md:col-span-5 md:flex md:justify-between md:gap-4 ${
            tab === "mat" ? "flex" : "hidden"
          }`}
        >
          <section aria-labelledby="npc-heading">
            <h2
              id="npc-heading"
              className="mb-2.5 text-[11px] font-bold font-subtitle uppercase tracking-[0.16em] text-gold-bright"
            >
              Ngọc Bội 5 Nhân Chứng (Đã ẩn vai bạn)
            </h2>
            <div className="grid grid-cols-5 gap-2">
              {npcs.map((npc) => (
                <button
                  key={npc.roleId}
                  type="button"
                  onClick={() => onOpenNpc(npc)}
                  className="group flex cursor-pointer flex-col items-center gap-1.5"
                >
                  <span className="jade-medallion flex h-12 w-12 items-center justify-center rounded-full">
                    <RoleGlyph role={npc} className="h-5 w-5 text-gold-bright" />
                  </span>
                  <span className="line-clamp-2 text-center text-[11px] font-medium leading-tight text-gold-bright/90 group-hover:text-silk">
                    {npc.shortTitle}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="clue-heading" className="flex flex-col justify-center md:flex-1">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2
                id="clue-heading"
                className="text-[11px] font-bold font-subtitle uppercase tracking-[0.16em] text-gold-bright"
              >
                Chiếu Vật Chứng Mật (A–H)
              </h2>
              <span className="shrink-0 font-mono text-xs text-gold">
                {unlockedCount} / {view.clues.length} đã mở
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2 md:gap-2.5 xl:grid-cols-4">
              {view.clues.map((clue, idx) => (
                <button
                  key={clue.id}
                  type="button"
                  disabled={!clue.unlocked}
                  onClick={() => onOpenClue(clue)}
                  style={clue.unlocked ? { transform: `rotate(${TILTS[idx] ?? "0deg"})` } : undefined}
                  className={`relative flex min-h-24 flex-col justify-between gap-1.5 rounded-sm p-3 text-left md:min-h-20 md:p-2.5 ${
                    clue.unlocked
                      ? `evidence-token ${clue.isMine ? "ring-2 ring-vermilion" : ""}`
                      : "evidence-locked cursor-not-allowed"
                  }`}
                >
                  <span className="flex items-center justify-between gap-1">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        clue.unlocked ? "bg-vermilion text-silk" : "bg-lacquer text-mist"
                      }`}
                    >
                      {clue.id}
                    </span>
                    {clue.isMine && clue.unlocked ? (
                      <span className="text-[10px] font-bold font-subtitle uppercase tracking-tight text-vermilion">
                        Của bạn
                      </span>
                    ) : null}
                  </span>
                  <span className="line-clamp-2 font-display text-lg font-bold leading-tight tracking-wide md:text-base">
                    {clue.title}
                  </span>
                  <span className="text-[11px] opacity-80 md:text-[10px]">
                    {clue.unlocked ? "Soi vật chứng" : `Mở sau Câu ${clue.unlockStep}`}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="trap-heading" className="border-t border-gold/25 pt-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
              <h2
                id="trap-heading"
                className="text-[11px] font-bold font-subtitle uppercase tracking-[0.14em] text-rose"
              >
                Góc Phải · Mật Thư Chưa Kiểm Chứng
              </h2>
              <span className="text-[11px] italic text-mist">Chưa qua kiểm chứng Ngỗ tác</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
              {([1, 2] as const).map((id) => {
                const opened = view.trapsOpened.includes(id);
                const Icon = TRAP_ICONS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={opened || pending}
                    onClick={() => onTrap(id)}
                    className={`trap-envelope grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-3 text-left ${
                      opened ? "opacity-50" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="line-clamp-2 text-[13px] font-bold leading-snug text-silk">
                        {TRAP_TITLES[id]}
                      </span>
                      <span className="block text-[11px] text-rose">
                        {opened ? "Đã mở niêm phong" : "Mở niêm phong mật"}
                      </span>
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold-bright/50 bg-vermilion">
                      <Icon className="h-4 w-4 text-silk" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Phone-only switch between the scroll and the mat; wider screens show both. */}
      <nav
        aria-label="Chuyển bàn phá án"
        className="grid shrink-0 grid-cols-2 border-t border-gold/30 bg-lacquer pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {(
          [
            { id: "case", label: "Tấu chương", Icon: ScrollText },
            { id: "mat", label: "Vật chứng", Icon: LayoutGrid },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => showTab(id)}
            className={`relative flex min-h-14 items-center justify-center gap-2 text-sm font-semibold transition ${
              tab === id ? "bg-jade text-gold-bright" : "text-mist"
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute inset-x-6 top-0 h-0.5 ${tab === id ? "bg-gold-bright" : "bg-transparent"}`}
            />
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
            {id === "mat" ? (
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                  hasNewClues ? "bg-vermilion text-silk" : "bg-jade-light text-gold-bright"
                }`}
              >
                {unlockedCount}/{view.clues.length}
                {hasNewClues ? <span className="sr-only"> — có vật chứng mới</span> : null}
              </span>
            ) : null}
          </button>
        ))}
      </nav>
    </main>
  );
}
