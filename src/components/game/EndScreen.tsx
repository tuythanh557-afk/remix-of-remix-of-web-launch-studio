import { Crown, Skull } from "lucide-react";
import type { GameResult } from "@/lib/game/content";

type Props = {
  result: GameResult;
  onLeaderboard: () => void;
  onPlayAgain: () => void;
};

/** Shows only win/lose, the score and the rank: never which answer failed or who was guilty. */
export function EndScreen({ result, onLeaderboard, onPlayAgain }: Props) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-4 sm:p-6">
      <div className="motion-enter w-full max-w-lg">
        <div className="scroll-roller" />
        <div className="ruled-silk-paper space-y-5 p-7 text-center sm:p-9">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 ${
              result.win
                ? "border-gold bg-gold/15 text-gold"
                : "border-vermilion bg-vermilion/10 text-vermilion"
            }`}
          >
            {result.win ? (
              <Crown className="h-8 w-8" aria-hidden="true" />
            ) : (
              <Skull className="h-8 w-8" aria-hidden="true" />
            )}
          </div>
          <div>
            <h1
              className={`font-display text-3xl font-bold sm:text-4xl ${
                result.win ? "text-ink" : "text-vermilion"
              }`}
            >
              {result.win ? "THẮNG — HOÀN THÀNH GIẢI MÃ" : "THUA — ĐIỀU TRA KHÉP LẠI"}
            </h1>
            <p className="mt-2 min-h-5 font-serif text-sm leading-relaxed text-sepia">
              {result.win
                ? "Hồ sơ giải mã hợp lệ đã được niêm phong và lưu vào Bảng Vàng."
                : `Lý do thua: ${result.lossReason ?? (result.deathReason ? "Tử vong trong quá trình điều tra." : "Chưa phá được án.")}`}
            </p>
          </div>

          <div className="flex items-center justify-around border border-wood/45 bg-silk-aged/80 p-4">
            <div>
              <div className="text-[11px] font-subtitle uppercase tracking-wider text-sepia">Điểm giải mã</div>
              <div className="font-mono text-2xl font-bold text-ink">{result.score} / 100</div>
            </div>
            {result.win && result.rank ? (
              <div className="border-l border-wood/40 pl-6">
                <div className="text-[11px] font-subtitle uppercase tracking-wider text-sepia">Xếp hạng</div>
                <div className="font-display text-3xl font-bold text-vermilion">{result.rank}</div>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={onLeaderboard}
              className="border border-wood/60 bg-silk-aged px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-silk-deep"
            >
              Xem Bảng Vàng
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="bg-vermilion px-4 py-2.5 text-sm font-bold text-silk transition hover:bg-vermilion-deep"
            >
              Chơi Lại Phiên Mới
            </button>
          </div>
        </div>
        <div className="scroll-roller" />
      </div>
    </main>
  );
}
