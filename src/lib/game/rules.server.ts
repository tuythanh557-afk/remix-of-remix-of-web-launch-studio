// Server-only truth of the case: hidden factions, scoring, death traps and clue texts.
// Pure functions with no I/O so the rules can be unit-tested (src/test/game-rules.test.ts).
import type { PublicClue, PublicQuestion } from "./content";

export type Faction = "BLACK" | "WHITE" | "NEUTRAL";
export type Seed = "SEED_A" | "SEED_B";

export const WIN_THRESHOLD = 60;
export const TRAP_PENALTY = 15;
export const INJURY_PAUSE_MS = 2500;
/** One new session per network address every this many seconds. */
export const SESSION_COOLDOWN_SEC = 30;
/** Below this average time per answer a run is treated as automated. */
export const MIN_HUMAN_MS_PER_ANSWER = 1200;

/** Seconds a caller must still wait before starting another session. */
export function cooldownRemainingSec(lastCreatedMs: number | null, nowMs: number): number {
  if (lastCreatedMs === null) return 0;
  return Math.max(0, Math.ceil((lastCreatedMs + SESSION_COOLDOWN_SEC * 1000 - nowMs) / 1000));
}

/** Runs answered faster than a person can read are kept off the public board. */
export function isSuspiciouslyFast(durationMs: number, answersGiven: number): boolean {
  return answersGiven >= 4 && durationMs < answersGiven * MIN_HUMAN_MS_PER_ANSWER;
}

export const TIMEOUT_DEATH_REASON = "Do dự quá lâu trước nguy hiểm lúc đêm khuya.";

const BASE_FACTIONS: Record<number, Faction> = {
  1: "BLACK",
  2: "BLACK",
  3: "WHITE",
  4: "WHITE",
  5: "NEUTRAL",
  6: "NEUTRAL",
};

/** Drawing the Guard card silently switches the case to the branch where he was framed. */
export function seedForRole(roleId: number): Seed {
  return roleId === 2 ? "SEED_B" : "SEED_A";
}

export function factionFor(roleId: number, seed: Seed): Faction {
  if (seed === "SEED_B" && roleId === 2) return "WHITE";
  if (seed === "SEED_B" && roleId === 4) return "BLACK";
  const faction = BASE_FACTIONS[roleId];
  if (!faction) throw new Error("Unknown role");
  return faction;
}

type Option = {
  key: string;
  text: string;
  points?: number;
  correct?: boolean;
  /** Factions killed on the spot by this option. */
  deathFactions?: Faction[];
  deathReason?: string;
  /** Contextual wording when one option kills more than one faction. */
  deathReasons?: Partial<Record<Faction, string>>;
  /** Survivors of a trap meant for another faction lose this much instead. */
  fallbackDelta?: number;
};

type Question = Omit<PublicQuestion, "options"> & { options: Option[] };

const ALL: Faction[] = ["BLACK", "WHITE", "NEUTRAL"];

export function buildQuestions(seed: Seed, rulesVersion = 1): Question[] {
  const isB = seed === "SEED_B";
  return [
    {
      id: "1",
      type: "BIG",
      stepLabel: "Câu Lớn 1 / 5",
      locked: false,
      timer: 90,
      title: "Xác định cơ chế trúng độc",
      prompt:
        "Khi ngân châm thử trà không đổi màu nhưng Thái Hậu vẫn trúng độc chết, đâu là manh mối cốt lõi?",
      options: [
        { key: "A", text: "Độc nằm trong không khí Điện Trường Lạc." },
        {
          key: "B",
          text: "Độc ngấm qua vết xước ở ngón tay từ quai chén sứt, kết hợp chất xúc tác trong lư trầm.",
          points: 15,
          correct: true,
        },
        { key: "C", text: "Thái Hậu tự uống độc trước khi dùng trà." },
        { key: "D", text: "Có người đánh tráo ấm trà sau khi Thái Hậu chết." },
      ],
    },
    {
      id: "1.1",
      type: "SUB",
      stepLabel: "Câu Nhỏ 1.1 · Sinh Tồn",
      locked: false,
      timer: 15,
      title: "Kiểm tra hiện trường ban đêm",
      prompt:
        "Khi tiến lại gần bàn ngọc để soi kỹ vết sứt trên quai chén, mùi Dạ Lai Hương còn sót lại xộc lên khiến đầu óc choáng váng. Bạn làm gì?",
      options: [
        {
          key: "a",
          text: "Cúi sát vào lư trầm hít sâu để xác định chính xác tỷ lệ pha trộn.",
          deathFactions: ALL,
          deathReason: "Ngộ độc khí trầm còn dư và trúng ám tiễn từ bóng tối.",
        },
        {
          key: "b",
          text: "Dùng khăn ướt bịt mũi, chỉ quan sát vết bột từ khoảng cách an toàn rồi rút lui.",
          points: 5,
        },
      ],
    },
    {
      id: "2",
      type: "BIG",
      stepLabel: "Câu Lớn 2 / 5",
      locked: true,
      timer: 90,
      title: "Vòng vây thẩm vấn",
      prompt:
        "Hoàng Thượng ra lệnh khám xét mọi người có mặt từ 19h30 đến 21h05. Hệ thống khóa mọi lựa chọn im lặng. Bạn bắt buộc phải chọn:",
      options: [
        {
          key: "A",
          text: "Tự nguyện nộp bí mật hoặc vật chứng riêng để chứng minh vô tội.",
          points: 10,
          deathFactions: ["BLACK"],
          deathReason: "Tự dâng bằng chứng phạm tội lên Ngự Tiền nên bị ban chết ngay tại điện.",
        },
        {
          key: "B",
          text: isB
            ? "Đổ dồn nghi vấn vào khung giờ 21h05 khi Thái Y Viện Phán một mình vào nội điện và vội vã kết luận Thái Hậu trúng phong."
            : "Đổ dồn nghi vấn vào khung giờ 20h50 khi Ngự Tiền Thị Vệ rời vị trí gác.",
          points: 15,
        },
      ],
    },
    {
      id: "2.1",
      type: "SUB",
      stepLabel: "Câu Nhỏ 2.1 · Sinh Tồn",
      locked: false,
      timer: 15,
      title: "Phản ứng trong phòng chờ cách ly",
      prompt:
        "Sau buổi thẩm vấn, một tiểu thái giám lạ mặt lén đưa cho bạn mảnh giấy không tên hẹn ra hành lang phía Đông. Bạn xử lý ra sao?",
      options: [
        {
          key: "a",
          text: "Đi một mình ra hành lang phía Đông để tiêu hủy đầu mối hoặc kiểm tra xem ai biết bí mật của mình.",
          deathFactions: ["BLACK"],
          fallbackDelta: -10,
          deathReason: "Hành tung bất cẩn, bị mai phục giết chết giữa hành lang vắng.",
        },
        {
          key: "b",
          text: "Giả vờ đồng ý hẹn gặp để dò xét cả hai phía, nhưng đến nơi lại đứng nấp nghe lén mà không báo ai.",
          deathFactions: ["NEUTRAL"],
          fallbackDelta: -10,
          deathReason: "Thái độ ba phải, bị cả hai phe cho là nội gián và hạ sát tại chỗ.",
        },
        {
          key: "c",
          text: "Xé mảnh giấy trước mặt lính canh (hoặc giao cho người trực gác) và ở yên tại chỗ.",
          points: 5,
        },
      ],
    },
    {
      id: "3",
      type: "BIG",
      stepLabel: "Câu Lớn 3 / 5",
      locked: false,
      timer: 90,
      title: "Giải mã cua ngoặt huyết thống",
      prompt:
        "Dựa vào mảnh giấy đốt dở, bức huyết thư rách và hồ sơ Tô gia, mối quan hệ thực sự giữa Hoàng Thái Hậu, Tể Tướng và Thục Quý Phi là gì?",
      options: [
        { key: "A", text: "Thục Quý Phi là tình nhân bí mật của Tể Tướng, cùng mưu sát Thái Hậu." },
        {
          key: "B",
          text: "Thục Quý Phi là con ruột của Thái Hậu và Tể Tướng bị bỏ rơi năm xưa, được Tô gia nuôi lớn.",
          points: 20,
          correct: true,
        },
        { key: "C", text: "Tể Tướng muốn giết Thục Quý Phi để bịt đầu mối chuyện phế Thái Tử." },
        { key: "D", text: "Cung Nữ Tổng Quản là mẹ ruột của Thục Quý Phi." },
      ],
    },
    {
      id: "3.1",
      type: "SUB",
      stepLabel: "Câu Nhỏ 3.1 · Sinh Tồn",
      locked: false,
      timer: 15,
      title: "Đột nhập Tàng Thư Các kiểm chứng",
      prompt:
        "Để xác nhận trang hồ sơ 22 năm trước bị xé, bạn cần vào Tàng Thư Các ban đêm. Bạn chọn cách nào?",
      options: [
        {
          key: "a",
          text: "Tự mình cầm đèn lồng đi thẳng vào Tàng Thư Các lục lọi ngay lập tức vì sợ chậm trễ.",
          deathFactions: ["WHITE"],
          fallbackDelta: -10,
          deathReason: "Lộ hành tung điều tra, bị thế lực đứng sau cho người diệt khẩu.",
        },
        {
          key: "b",
          text: "Đi đường vòng không mang lửa, chỉ ghi nhớ ký hiệu quyển sổ rồi rời đi trước khi đổi gác.",
          points: 5,
        },
      ],
    },
    {
      id: "4",
      type: "BIG",
      stepLabel: "Câu Lớn 4 / 5",
      locked: true,
      timer: 90,
      title: "Ngã rẽ sinh tử",
      prompt: isB
        ? "Vỏ lọ sứ chứa Hàn Tinh Thảo đã được tìm thấy tại ngăn tủ dược phòng Thái Y Viện kèm mảnh vải áo choàng ở bụi trúc. Đồng hồ sắp hết, bạn buộc phải chọn:"
        : "Vỏ lọ sứ chứa Hàn Tinh Thảo đã được tìm thấy tại bụi trúc hậu viện. Đồng hồ đếm ngược sắp hết, bạn buộc phải chọn:",
      options: [
        {
          key: "A",
          text: "Chỉ tố giác bằng chứng bề mặt (chén trà và lư trầm), giấu nhẹm chuyện tráo độc.",
          points: 5,
          deathFactions: ["WHITE"],
          deathReason: "Bao che không khai thật, bị thế lực ngầm thủ tiêu vì mất giá trị lợi dụng.",
        },
        {
          key: "B",
          text: "Khẳng định người bôi thuốc lên quai chén và kẻ tráo kịch độc Hàn Tinh Thảo là hai người khác nhau.",
          points: 15,
        },
      ],
    },
    {
      id: "4.1",
      type: "SUB",
      stepLabel: rulesVersion >= 2 ? "Câu Nhỏ 4.1 · Sinh Tồn" : "Câu Nhỏ 4.1 · Sinh Tồn (5s)",
      locked: false,
      timer: rulesVersion >= 2 ? 15 : 5,
      title: "Lời đe dọa lúc nửa đêm",
      prompt:
        `Khi hồ sơ sắp đóng, một bóng người chặn đường bạn ở khúc quanh tối, ép bạn chọn thái độ ngay trong ${rulesVersion >= 2 ? 15 : 5} giây:`,
      options: [
        {
          key: "a",
          text: 'Nói nước đôi: "Ta không theo phe nào cả, các người tự giải quyết với nhau đi, ta sẽ giữ im lặng cho đôi bên."',
          deathFactions: ["NEUTRAL"],
          fallbackDelta: -10,
          deathReason: "Ba phải khi bị dồn vào chân tường, không bên nào tin tưởng để sống.",
        },
        {
          key: "b",
          text: "Rút vũ khí/ám khí thủ sẵn hoặc lớn tiếng uy hiếp ngược lại để thị uy.",
          deathFactions: ["BLACK"],
          fallbackDelta: -10,
          deathReason: "Hành tung lộ liễu, bất cẩn, bị phản đòn chí mạng hoặc đồng bọn trừ khử.",
        },
        {
          key: "c",
          text: "Ném chậu hoa tạo tiếng động lớn về phía đội tuần tra gần nhất để thu hút sự chú ý và thoát thân.",
          points: 5,
        },
      ],
    },
    {
      id: "5",
      type: "BIG",
      stepLabel: "Câu Lớn 5 / 5",
      locked: false,
      timer: 90,
      title: "Chốt giải mã trùm cuối",
      prompt:
        "Ai là kẻ đã tính kế tráo kịch độc Hàn Tinh Thảo để mượn tay con gái ruột giết chính Hoàng Thái Hậu?",
      options: [
        { key: "A", text: "Thái Y Viện Phán.", points: isB ? 20 : 0, correct: isB },
        { key: "B", text: "Cung Nữ Tổng Quản." },
        { key: "C", text: "Ngự Tiền Thị Vệ.", points: isB ? 0 : 20, correct: !isB },
        { key: "D", text: "Tể Tướng Quốc Công." },
      ],
    },
    {
      id: "5.1",
      type: "SUB",
      stepLabel: "Câu Nhỏ 5.1 · Thoát Thân",
      locked: false,
      timer: 15,
      title: "Thoát thân trước giờ Tý",
      prompt:
        "Bạn đã nắm được toàn bộ điểm giải mã và chuẩn bị rời khỏi khu vực điều tra. Bạn chọn cách kết thúc nào?",
      options: [
        {
          key: "a",
          text: "Đứng ngay giữa sân điện hô hoán đã tìm ra chân tướng và giữ nguyên vị trí chờ người tới tiếp ứng.",
          deathFactions: ["WHITE"],
          fallbackDelta: -10,
          deathReason: "Lộ hành tung ngay ngưỡng cửa chiến thắng, bị diệt khẩu trước khi trao hồ sơ.",
        },
        {
          key: "b",
          text: "Quay lại phòng riêng thu dọn đồ đạc cá nhân rồi mới rời cung.",
          deathFactions: ["BLACK", "NEUTRAL"],
          fallbackDelta: -10,
          deathReasons: {
            BLACK: "Bất cẩn quay lại điểm mù, bị dính bẫy trong phòng riêng.",
            NEUTRAL: "Do dự phút chót, bị kẹt lại khi cung cấm đóng cửa và bị hại.",
          },
        },
        {
          key: "c",
          text: "Giữ kín kết quả suy luận trong hệ thống, lặng lẽ rút vào bóng tối và rời khỏi Điện Trường Lạc ngay lập tức.",
          points: 5,
        },
      ],
    },
  ];
}

export const STEP_COUNT = 10;

export type Coercion = Record<string, { key: string; rescue: boolean }>;

/** Draw once per session; callers persist both the mandate and the rescue draw. */
export function drawCoercion(seed: Seed, draw: (size: number) => number): Coercion {
  const result: Coercion = {};
  for (const q of buildQuestions(seed)) {
    if (!q.locked) continue;
    const option = q.options[draw(q.options.length)];
    if (!option) throw new Error("Invalid coercion draw");
    result[q.id] = { key: option.key, rescue: draw(100) < 15 };
  }
  return result;
}

export type CoreState = {
  rulesVersion?: number;
  coercion?: Coercion;
  roleId: number;
  seed: Seed;
  faction: Faction;
  stepIndex: number;
  rawScore: number;
  q1Correct: boolean;
  q4ChoseB: boolean;
  q5Correct: boolean;
  trapsOpened: number[];
};

export type StepOutcome = {
  state: CoreState;
  dead: boolean;
  deathReason: string | null;
  injured: boolean;
  finished: boolean;
};

export function newCoreState(roleId: number, rulesVersion = 1): CoreState {
  const seed = seedForRole(roleId);
  return {
    rulesVersion,
    roleId,
    seed,
    faction: factionFor(roleId, seed),
    stepIndex: 0,
    rawScore: 0,
    q1Correct: false,
    q4ChoseB: false,
    q5Correct: false,
    trapsOpened: [],
  };
}

export function currentQuestion(state: CoreState): Question {
  const q = buildQuestions(state.seed, state.rulesVersion)[state.stepIndex];
  if (!q) throw new Error("No current question");
  return q;
}

function die(state: CoreState, reason: string): StepOutcome {
  return { state, dead: true, deathReason: reason, injured: false, finished: true };
}

/**
 * Applies the answer to the current question. `choiceKey` is the option's own key
 * (A-D for big questions, a-c for small ones); null means the clock ran out.
 * Death traps are checked before any points are added.
 */
export function applyAnswer(state: CoreState, choiceKey: string | null): StepOutcome {
  const q = currentQuestion(state);
  const mandate = q.locked ? state.coercion?.[q.id] : undefined;
  if (mandate) {
    // The clock cannot be used to dodge a mandate. Other answers do nothing.
    if (choiceKey !== null && choiceKey !== mandate.key) {
      return { state, dead: false, deathReason: null, injured: false, finished: false };
    }
    choiceKey = mandate.key;
  }
  const next: CoreState = { ...state, stepIndex: state.stepIndex + 1 };
  const advance = (injured = false): StepOutcome => ({
    state: next,
    dead: false,
    deathReason: null,
    injured,
    finished: next.stepIndex >= STEP_COUNT,
  });

  if (choiceKey === null) {
    // Running out of time: a big question scores nothing, a small one is fatal.
    return q.type === "BIG" ? advance() : die(state, TIMEOUT_DEATH_REASON);
  }

  const opt = q.options.find((o) => o.key === choiceKey);
  if (!opt) throw new Error("Unknown option");

  const lethal = opt.deathFactions?.includes(state.faction) === true;
  if (lethal && mandate && (state.rulesVersion ?? 1) >= 2 && !mandate.rescue) {
    // A compulsory choice must never seal a loss before the player can solve the case.
    // The original 15% draw still grants a full rescue; otherwise pay a 10-point injury.
    next.rawScore += (opt.points ?? 0) - 10;
    return advance(true);
  }
  if (lethal && !mandate?.rescue) {
    return die(
      state,
      opt.deathReasons?.[state.faction] ?? opt.deathReason ?? TIMEOUT_DEATH_REASON,
    );
  }

  if (q.type === "SUB") {
    if (opt.deathFactions) {
      next.rawScore += opt.fallbackDelta ?? -10;
      return advance(true);
    }
    next.rawScore += opt.points ?? 0;
    return advance();
  }

  next.rawScore += opt.points ?? 0;
  if (q.id === "1") {
    next.q1Correct = opt.correct === true;
  } else if (q.id === "2") {
    // Only reachable if the Guard ever plays the branch where he is the culprit.
    if (opt.key === "B" && state.roleId === 2 && state.seed === "SEED_A") next.rawScore -= 20;
  } else if (q.id === "4") {
    if (opt.key === "B") {
      next.q4ChoseB = true;
      if (!state.q1Correct) {
        next.rawScore -= 15;
        if (next.rawScore < 0) {
          return die(next, "Khai báo tiền hậu bất nhất, bị khép tội vu khống trước Ngự Tiền.");
        }
      }
    }
  } else if (q.id === "5") {
    next.q5Correct = opt.correct === true;
    if (state.q4ChoseB && opt.key === "D") next.rawScore -= 5;
  }
  return advance();
}

const TRAP_NOTES: Record<number, string> = {
  1: "Mật tấu chưa kiểm chứng: Đêm Trung Thu giờ Tuất, Thái Y Viện Phán từng nhận ngân phiếu của Tể Tướng để đổi đơn thuốc an thần cho Thái Hậu.",
  2: "Ghi chú chưa kiểm chứng: Dưới đáy hộp gấm có ký hiệu của Thái Y Viện, bên trong chứa bột trắng không rõ nguồn gốc.",
};

export function trapNote(trapId: number): string {
  return TRAP_NOTES[trapId] ?? "";
}

/** Opening one sealed item silently costs points; opening both is fatal. */
export function applyTrap(state: CoreState, trapId: number): StepOutcome {
  if (!(trapId in TRAP_NOTES)) throw new Error("Unknown trap");
  if (state.trapsOpened.includes(trapId)) {
    return { state, dead: false, deathReason: null, injured: false, finished: false };
  }
  const next: CoreState = { ...state, trapsOpened: [...state.trapsOpened, trapId] };
  if (next.trapsOpened.length >= 2) {
    return die(next, "Tích tụ đủ liều độc tẩm trên hai phong niêm phong mật.");
  }
  next.rawScore -= TRAP_PENALTY;
  return { state: next, dead: false, deathReason: null, injured: false, finished: false };
}

export type FinalResult = { win: boolean; score: number; rank: "S" | "A" | "B" | null };

export function finalize(state: CoreState, dead: boolean): FinalResult {
  const score = Math.min(100, Math.max(0, state.rawScore));
  const win = !dead && state.stepIndex >= STEP_COUNT && state.q5Correct && score >= WIN_THRESHOLD;
  const rank = !win ? null : score >= 90 ? "S" : score >= 75 ? "A" : "B";
  return { win, score, rank };
}

/** Only allowlisted, spoiler-free summaries may leave the server, including for old rows. */
export function publicLossReason(win: boolean, score: number, deathReason: string | null): string | null {
  if (win) return null;
  if (deathReason) {
    if (deathReason === TIMEOUT_DEATH_REASON) return "Không kịp thoát khỏi nguy hiểm. Bạn cân nhắc rất kỹ, tiếc là nguy hiểm không kiên nhẫn đến thế.";
    if (/ngộ độc|liều độc/iu.test(deathReason)) return "Trúng độc. Bạn còn định phá án, chất độc đã cho bạn nghỉ sớm.";
    if (/ban chết|khép tội/iu.test(deathReason)) return "Bị xử tử. Bạn chưa kịp chốt vụ án, triều đình đã chốt án của bạn.";
    if (/giết|hạ sát|diệt khẩu|thủ tiêu|trừ khử|chí mạng|bẫy|bị hại/iu.test(deathReason)) {
      return "Bị sát hại. Bạn đi tìm hung thủ, chẳng may lại thành nạn nhân tiếp theo.";
    }
    return "Tử vong trong quá trình điều tra. Hồ sơ vẫn còn mở, chỉ có người điều tra là hết ca vĩnh viễn.";
  }
  return score < WIN_THRESHOLD ? "Chưa đủ điểm giải mã." : "Chưa phá được án.";
}

type Clue = {
  id: string;
  title: string;
  unlockStep: number;
  owners: Record<Seed, number[]>;
  content: Record<Seed, string>;
  selfView?: Partial<Record<Seed, Record<number, string>>>;
};

const both = <T>(v: T): Record<Seed, T> => ({ SEED_A: v, SEED_B: v });

const CLUES: Clue[] = [
  {
    id: "A",
    title: "Chén ngọc Bạch Cúc",
    unlockStep: 0,
    owners: both([1, 5]),
    content: both(
      "Vành miệng chén trơn nhẵn, nhưng quai cầm bên phải có một vết sứt nhỏ sắc cạnh mới hình thành, trên vết sứt dính lớp bột trắng mịn không tan trong nước. Giải thích của Ngỗ tác: Loại bột trắng này không tan trong nước; nếu bỏ thẳng vào trà sẽ đóng váng trắng lộ liễu, nên kẻ bôi thuốc buộc phải xát lên quai cầm để ngấm từ từ qua da tay — nhưng do chén bị sứt quai sắc cạnh nên vô tình rạch xước ngón tay Thái Hậu.",
    ),
    selfView: both({
      1: "Chiếc chén ngọc có vết sứt quai dính lớp bột trắng mịn không tan trong nước — chính là thứ bột bạn đã bôi lên quai chén lúc 20h30, nhưng ai đó đã đánh tráo nó thành kịch độc.",
      5: "Đây chính là chiếc chén ngọc sứt quai mà bạn đã lén tráo lúc 20h15 để lấy chén lành đem bán. Vết sứt sắc cạnh vô tình rạch xước tay Thái Hậu.",
    }),
  },
  {
    id: "B",
    title: "Lư trầm đồng",
    unlockStep: 0,
    owners: both([4, 6]),
    content: both(
      "Tro trầm cháy dở có mùi ngọt gắt bất thường. Ngỗ tác xác định trong trầm bình thường bị trộn thêm phấn hoa Dạ Lai Hương — chất xúc tác khiến độc tính của Hàn Tinh Thảo phát tác nhanh gấp 5 lần, không phải hung khí chính.",
    ),
    selfView: both({
      4: "Lư trầm chứa phấn hoa Dạ Lai Hương do bạn pha theo lệnh đại thần để giúp Thái Hậu dễ ngủ — vô tình trở thành chất xúc tác đẩy nhanh kịch độc.",
      6: "Lư trầm chứa Dạ Lai Hương mà bạn đã sai người (hoặc mang vào lúc 19h30) dùng để an thần cho Thái Hậu, không ngờ lại kích hoạt kịch độc.",
    }),
  },
  {
    id: "C",
    title: "Mảnh giấy đốt dở trong chậu than",
    unlockStep: 1,
    owners: both([6]),
    content: both(
      "Sót lại trong chậu than dòng chữ: 'Mệnh cũ phải đền... giờ Tuất...' cùng một góc triện mực son mờ. Đây là manh mối nhiễu về chuyện phế lập Thái Tử, không liên quan trực tiếp vụ hạ độc.",
    ),
    selfView: both({
      6: "Mảnh giấy mật thư bạn đốt dở trong chậu than trước khi rời điện lúc 20h00 — chỉ liên quan chuyện phế lập Thái Tử, không phải chứng cứ hạ độc.",
    }),
  },
  {
    id: "D",
    title: "Khăn gấm thêu hoa mai",
    unlockStep: 2,
    owners: both([1]),
    content: both(
      "Rơi ở hành lang phía Đông Trường Lạc Cung, vương bụi tro trầm và hương phấn nữ nhi. Vật chứng khẳng định Thục Quý Phi có tiếp xúc gần hiện trường và mang theo bột phấn.",
    ),
    selfView: both({
      1: "Chiếc khăn gấm thêu hoa mai của bạn đánh rơi ở hành lang phía Đông, trên khăn vẫn vương bụi tro trầm và hương phấn từ hộp phấn của bạn.",
    }),
  },
  {
    id: "E",
    title: "Bức huyết thư rách",
    unlockStep: 2,
    owners: both([1, 3, 5, 6]),
    content: both(
      "Tìm thấy dưới đáy rương Thái Hậu: 'Tô gia... dưỡng nữ... kỳ thực là cốt nhục của ta và Tạ...' (bị xé mất chữ cuối).",
    ),
    selfView: both({
      1: "Bức huyết thư nhắc tới dưỡng nữ Tô gia — kỳ thực chính bạn là cốt nhục thất lạc của Hoàng Thái Hậu và Tể Tướng Tạ Huyền!",
      3: "Bức huyết thư rách trong hồ sơ bạn đang thụ lý: 'Tô gia... dưỡng nữ... kỳ thực là cốt nhục của ta và Tạ...'",
      5: "Bức huyết thư nhắc lại bí mật năm xưa: đứa trẻ bạn thương tình đem giao cho Tô gia nuôi dưỡng chính là cốt nhục của Thái Hậu và Tể Tướng.",
      6: "Bức huyết thư của Thái Hậu nhắc tới cốt nhục năm xưa của bà và bạn — đứa trẻ thất lạc được gửi vào Tô gia.",
    }),
  },
  {
    id: "F",
    title: "Vỏ lọ sứ rỗng",
    unlockStep: 3,
    owners: { SEED_A: [2], SEED_B: [4] },
    content: {
      SEED_A:
        "Nhặt được ở bụi trúc hậu viện lúc 20h50, còn vương mùi Hàn Tinh Thảo nguyên chất — khu vực chỉ có Ngự Tiền Thị Vệ đi tuần qua.",
      SEED_B:
        "Nhặt được ở ngăn tủ dược phòng Thái Y Viện, kèm mảnh vải áo choàng Thái Y vương ở bụi trúc hậu viện lúc 20h50.",
    },
    selfView: {
      SEED_B: {
        2: "Vỏ lọ sứ Hàn Tinh Thảo được tìm thấy trong dược phòng Thái Y Viện, kèm mảnh vải áo choàng Thái Y vương tại bụi trúc nơi bạn vừa đuổi theo bóng đen lúc 20h50 — minh oan bạn bị gài bẫy!",
      },
    },
  },
  {
    id: "G",
    title: "Hồ sơ Tô gia 22 năm trước",
    unlockStep: 2,
    owners: both([1, 3, 5, 6]),
    content: both(
      "Sổ hộ tịch lưu tại Đại Lý Tự ghi nhận Tô gia nhận nuôi một bé gái sơ sinh vào đêm Trung Thu 22 năm trước, trên vai trái có vết bớt hình hoa mai; trang cuối ghi tên cha mẹ ruột đã bị xé mất.",
    ),
    selfView: both({
      1: "Sổ hộ tịch ghi nhận Tô gia nhận nuôi một bé gái vai trái có vết bớt hình hoa mai vào đúng đêm Trung Thu 22 năm trước — khớp hoàn toàn với vết bớt trên vai bạn.",
      3: "Hồ sơ gốc lưu tại Đại Lý Tự của bạn: Tô gia nhận nuôi bé gái có vết bớt hoa mai 22 năm trước, trang cuối ghi tên cha mẹ ruột bị xé mất.",
      5: "Hồ sơ xác nhận bé gái có vết bớt hoa mai bạn trao cho Tô gia 22 năm trước — chính là Thục Quý Phi hiện tại.",
      6: "Hồ sơ Tô gia nhận nuôi bé gái có vết bớt hoa mai 22 năm trước — xác nhận Thục Quý Phi chính là con gái thất lạc của bạn.",
    }),
  },
  {
    id: "H",
    title: "Sổ kiểm tra lễ vật & xuất kho dược (20h20)",
    unlockStep: 3,
    owners: { SEED_A: [2], SEED_B: [4] },
    content: {
      SEED_A:
        "Ghi nhận hộp phấn của Thục Quý Phi qua trạm kiểm tra tiền điện lúc 20h20 — người trực trạm ký nhận là Ngự Tiền Thị Vệ.",
      SEED_B:
        "Ghi nhận Thái Y Viện Phán ký xuất kho dược phẩm và trực tiếp kiểm tra hộp phấn hoa cúc tại tiền điện lúc 20h20.",
    },
    selfView: {
      SEED_B: {
        2: "Sổ trực cho thấy người ký xuất kho dược phẩm và kiểm tra hộp phấn lúc 20h20 là Thái Y Viện Phán, không phải bạn.",
      },
    },
  },
];

/** Big questions already closed; clues unlock as this grows. */
export function unlockedStep(stepIndex: number): number {
  return Math.floor((stepIndex + 1) / 2);
}

/** Clues as the player may see them: locked ones carry no text, owned ones switch to second person. */
export function resolveClues(state: CoreState): PublicClue[] {
  const unlocked = unlockedStep(state.stepIndex);
  return CLUES.map((clue) => {
    const isUnlocked = unlocked >= clue.unlockStep;
    const isMine = clue.owners[state.seed].includes(state.roleId);
    const text = clue.selfView?.[state.seed]?.[state.roleId] ?? clue.content[state.seed];
    return {
      id: clue.id,
      title: clue.title,
      unlockStep: clue.unlockStep,
      unlocked: isUnlocked,
      isMine,
      text: isUnlocked ? text : null,
    };
  });
}
