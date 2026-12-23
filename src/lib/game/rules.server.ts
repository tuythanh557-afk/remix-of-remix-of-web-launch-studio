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
        "Một dấu vết có thể giải thích cái chết nhưng chưa giải thích được cách độc vào cơ thể. Hãy đối chiếu biên bản Ngỗ tác, chén ngọc và lư trầm: chuỗi nguyên nhân nào không cần giả định thêm một lần đầu độc ngoài hồ sơ?",
      options: [
        {
          key: "A",
          text: "Độc phát tán trong khói trầm; vết xước và lớp bột trên quai chén chỉ là dấu vết xuất hiện sau khi Thái Hậu đã hít khí độc.",
        },
        {
          key: "B",
          text: "Bột trên quai chén sứt ngấm qua vết xước; Dạ Lai Hương trong lư trầm chỉ đẩy nhanh dược tính sau khi độc đã vào máu.",
          points: 15,
          correct: true,
        },
        {
          key: "C",
          text: "Thái Hậu đã uống thuốc an thần nhiễm độc từ trước; chén sứt và mùi trầm bất thường là dấu vết được bố trí để che giấu liều thuốc.",
        },
        {
          key: "D",
          text: "Ấm trà bị tráo sau khi nhập điện; bột không tan được thêm vào để giả cơ chế ngấm qua da, còn lư trầm nhằm xóa mùi thuốc.",
        },
        {
          key: "E",
          text: "Bột trên quai chén theo tay dính vào miệng; vết xước hình thành lúc buông chén, còn hương trầm làm liều độc đã nuốt phát tác.",
        },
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
        "Bạn choáng khi tới gần bàn ngọc. Từ cửa vẫn nhìn được quai chén; khói đang dạt về bàn, còn trong điện có tiếng động chưa rõ nguồn. Trong một lượt quan sát ngắn, bạn chọn cách nào để vừa ghi nhận dấu vết vừa hạn chế tiếp xúc?",
      options: [
        {
          key: "a",
          text: "Che mũi bằng khăn ướt, tới bên bàn đậy bớt nắp lư rồi nhìn sát quai chén; giảm nguồn khói trước khi ghi nhận dấu vết.",
          deathFactions: ALL,
          deathReason: "Ngộ độc khí trầm còn dư và trúng ám tiễn từ bóng tối.",
        },
        {
          key: "b",
          text: "Che mũi bằng khăn ướt, giữ vị trí ngoài luồng khói và nhìn quai chén từ cửa; ghi nhận dấu vết trước khi rời khỏi điện.",
          points: 5,
        },
        {
          key: "c",
          text: "Che mũi bằng khăn ướt, chuyển chén ra sát cửa rồi kiểm tra dưới ánh đèn; rút ngắn thời gian phải đứng trong điện.",
          deathFactions: ALL,
          deathReason: "Trúng độc khi tiếp xúc trực tiếp với vật chứng chưa được cách ly.",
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
        "Hoàng Thượng ra lệnh khám xét những người có mặt từ 19h30 đến 21h05. Một lời khai đúng thời gian chưa chắc chứng minh được ai đã chạm vào thuốc. Giữa việc công khai ngay và yêu cầu đối chiếu trước, mật lệnh buộc bạn chọn một cách trình bày:",
      options: [
        {
          key: "A",
          text: "Trình toàn bộ vật chứng riêng và lời khai của mình để đối chiếu công khai, lấy sự minh bạch chứng minh rằng mình không che giấu.",
          points: 10,
          deathFactions: ["BLACK"],
          deathReason: "Tự dâng bằng chứng phạm tội lên Ngự Tiền nên bị ban chết ngay tại điện.",
        },
        {
          key: "B",
          text: isB
            ? "Tạm giữ vật chứng riêng để đối chiếu sau, trước mắt buộc Thái Y Viện Phán giải thích vì sao một mình vào nội điện lúc 21h05 rồi kết luận trúng phong."
            : "Tạm giữ vật chứng riêng để đối chiếu sau, trước mắt buộc Ngự Tiền Thị Vệ giải thích khoảng trống 20h50 khi rời vị trí gác.",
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
        "Một tiểu thái giám lạ đưa giấy không tên hẹn bạn ra hành lang Đông, nói người hẹn có thể bổ sung lời khai. Giấy không có dấu xác nhận; nơi hẹn nằm ngoài tầm nhìn của lính trực. Bạn ưu tiên cách nào để giữ khả năng kiểm chứng mà không tự tạo một khoảng trống hành tung?",
      options: [
        {
          key: "a",
          text: "Giữ nguyên giấy, đến sớm và đứng gần đầu hành lang để ghi nhận người tới; chỉ báo lính trực sau khi xác định được người hẹn.",
          deathFactions: ["BLACK"],
          fallbackDelta: -10,
          deathReason: "Hành tung bất cẩn, bị mai phục giết chết giữa hành lang vắng.",
        },
        {
          key: "b",
          text: "Giữ nguyên giấy, nhờ tiểu thái giám báo mình sẽ tới rồi quan sát từ lối rẽ; chỉ bước ra khi nhận ra người có thể làm chứng.",
          deathFactions: ["NEUTRAL"],
          fallbackDelta: -10,
          deathReason: "Thái độ ba phải, bị cả hai phe cho là nội gián và hạ sát tại chỗ.",
        },
        {
          key: "c",
          text: "Giữ nguyên giấy, giao lính trực ghi giờ nhận và đề nghị đưa người hẹn tới; ở lại phòng chờ để việc tiếp xúc có người chứng kiến.",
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
        "Huyết thư bị mất phần cuối; hồ sơ hộ tịch cũng mất trang ghi cha mẹ. Đối chiếu chữ còn lại, thời điểm nhận nuôi và dấu nhận dạng, quan hệ nào có nhiều chứng cứ độc lập nhất? Không dùng chuyện phế lập để tự lấp phần bị xé.",
      options: [
        {
          key: "A",
          text: "Thục Quý Phi là dưỡng nữ Tô gia và có quan hệ bí mật với Tể Tướng; huyết thư dùng chữ 'cốt nhục' để che giấu liên quan đến vụ phế lập, hai người cùng mưu sát Thái Hậu.",
        },
        {
          key: "B",
          text: "Thục Quý Phi là con của Thái Hậu và Tể Tướng, được Tô gia nhận nuôi; chữ còn lại nói về cha mẹ, còn mốc nhận nuôi và vết bớt nối với nàng.",
          points: 20,
          correct: true,
        },
        {
          key: "C",
          text: "Thục Quý Phi là con ruột Tô gia; Tể Tướng dựng huyết thư để gắn nàng với Thái Hậu, che đậy âm mưu phế Thái Tử và chuẩn bị diệt khẩu.",
        },
        {
          key: "D",
          text: "Cung Nữ Tổng Quản là mẹ ruột Thục Quý Phi; bà giao con cho Tô gia theo lệnh Thái Hậu, còn chữ 'Tạ' trong huyết thư chỉ là tên người giữ hồ sơ.",
        },
        {
          key: "E",
          text: "Thục Quý Phi là con của Thái Hậu và một người thuộc Tạ gia, chưa thể gọi tên cha; Tể Tướng chỉ thay người thân thu xếp việc nhận nuôi tại Tô gia.",
        },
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
        "Bạn đã có bản chép hộ tịch, chỉ cần kiểm tra dấu xé và ký hiệu quyển gốc. Lịch đổi gác cho thấy lối vòng có thể đi rồi về trong canh này; xin đèn ở lối chính sẽ phải ghi tên và mục đích vào sổ đang do người chưa được xác minh giữ. Bạn chọn cách kiểm chứng nào?",
      options: [
        {
          key: "a",
          text: "Xin đèn và ghi tên ở lối chính, dùng thủ tục làm chứng cho việc kiểm tra; chép ký hiệu và dấu xé rồi trả sổ trước khi đổi gác.",
          deathFactions: ["WHITE"],
          fallbackDelta: -10,
          deathReason: "Lộ hành tung điều tra, bị thế lực đứng sau cho người diệt khẩu.",
        },
        {
          key: "b",
          text: "Theo lịch đổi gác đi lối vòng không mang lửa, chỉ kiểm tra ký hiệu và dấu xé; giữ nguyên quyển gốc rồi rời trước khi đổi gác.",
          points: 5,
        },
        {
          key: "c",
          text: "Xin người giữ sổ mang quyển gốc tới phòng chờ, dùng người giao nhận làm chứng; ghi rõ trang cần kiểm tra để tránh lấy nhầm sổ.",
          deathFactions: ["WHITE"],
          fallbackDelta: -10,
          deathReason: "Lộ mục tiêu kiểm chứng cho người chưa được xác minh, bị thủ tiêu trước khi nhận hồ sơ.",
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
        ? "Vỏ lọ được tìm thấy trong dược phòng; mảnh vải ở bụi trúc lại ghi dấu một lượt đi qua lúc 20h50. Hãy đối chiếu thêm sổ lễ vật 20h20: nơi tìm thấy vật chứng và thời điểm tráo thuốc có nhất thiết là một? Mật lệnh buộc bạn chọn phạm vi kết luận:"
        : "Vỏ lọ được tìm thấy tại bụi trúc lúc 20h50, nhưng hộp phấn đã qua trạm kiểm tra lúc 20h20. Hãy đối chiếu thêm sổ lễ vật: nơi bỏ lọ và thời điểm tráo thuốc có nhất thiết là một? Mật lệnh buộc bạn chọn phạm vi kết luận:",
      options: [
        {
          key: "A",
          text: "Tách cơ chế chén–trầm khỏi vụ tráo độc; chỉ trình vật chứng đã kiểm chứng, giữ riêng vỏ lọ để tránh vu khống khi chưa rõ thủ phạm.",
          points: 5,
          deathFactions: ["WHITE"],
          deathReason: "Bao che không khai thật, bị thế lực ngầm thủ tiêu vì mất giá trị lợi dụng.",
        },
        {
          key: "B",
          text: "Ghép cơ chế chén–trầm với vụ tráo độc; đối chiếu quai chén và nguồn lọ để chứng minh người bôi thuốc không nhất thiết là kẻ tráo độc.",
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
        `Một người không xưng tên chặn lối ở khúc quanh tối. Đội tuần tra đang ở đoạn hành lang phía sau; đối phương đứng giữa bạn và vùng có đèn phía trước. Bạn có ${rulesVersion >= 2 ? 15 : 5} giây để chọn cách tạo người chứng kiến mà không phải tiến qua đối phương:`,
      options: [
        {
          key: "a",
          text: "Lùi một bước, hạ giọng hứa tạm giữ kín hồ sơ và đề nghị cùng đợi đội tuần tra; dùng thỏa thuận để tránh xung đột trước mắt.",
          deathFactions: ["NEUTRAL"],
          fallbackDelta: -10,
          deathReason: "Ba phải khi bị dồn vào chân tường, không bên nào tin tưởng để sống.",
        },
        {
          key: "b",
          text: "Giữ tay trên vũ khí, vòng qua đối phương tới vùng có đèn và yêu cầu xưng tên; dùng ánh sáng để kiểm chứng trước khi bàn điều kiện.",
          deathFactions: ["BLACK"],
          fallbackDelta: -10,
          deathReason: "Hành tung lộ liễu, bất cẩn, bị phản đòn chí mạng hoặc đồng bọn trừ khử.",
        },
        {
          key: "c",
          text: "Lùi về phía đội tuần tra, làm đổ chậu hoa cạnh mình để báo động và giữ hồ sơ kín; chỉ trình khi người tuần tra đã tới chứng kiến.",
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
        "Người làm chén bị sứt, người bôi phấn và người tạo điều kiện cho độc phát tác có thể khác nhau. Ai có chuỗi chứng cứ nối nguồn thuốc, cơ hội tiếp xúc trước 20h30 và dấu vết sau đó, đủ để quy trách nhiệm tráo kịch độc — thay vì chỉ có động cơ hoặc xuất hiện tại hiện trường?",
      options: [
        {
          key: "A",
          text: "Thái Y Viện Phán — dấu vết dược phẩm, khả năng tiếp cận hộp phấn và lộ trình của lọ độc đều có thể quy về người này.",
          points: isB ? 20 : 0,
          correct: isB,
        },
        {
          key: "B",
          text: "Cung Nữ Tổng Quản — việc tráo chén, khả năng tiếp cận lễ vật và những khoảng trống trong lịch trực tạo thành đường hạ độc.",
        },
        {
          key: "C",
          text: "Ngự Tiền Thị Vệ — dấu vết tại bụi trúc, thời điểm rời vị trí gác và chữ ký kiểm tra hộp phấn tạo thành đường hạ độc.",
          points: isB ? 0 : 20,
          correct: !isB,
        },
        {
          key: "D",
          text: "Tể Tướng Quốc Công — lư trầm an thần, mật thư phế lập và bí mật huyết thống tạo thành động cơ cùng điều kiện hạ độc.",
        },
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
        "Kết luận đã niêm kín nhưng chưa có xác nhận đội tiếp ứng tới cửa điện. Lối vòng bạn khảo sát vẫn thông tới nơi có người bảo vệ; quay về phòng phải qua đoạn hành lang không có người chứng kiến. Bạn chọn cách bàn giao nào để không đánh đổi an toàn lấy một thủ tục chưa được xác minh?",
      options: [
        {
          key: "a",
          text: "Tới cửa điện trình hồ sơ và đứng dưới đèn chờ đội tiếp ứng; giữ quy trình bàn giao công khai dù chưa xác nhận được người nhận.",
          deathFactions: ["WHITE"],
          fallbackDelta: -10,
          deathReason: "Lộ hành tung ngay ngưỡng cửa chiến thắng, bị diệt khẩu trước khi trao hồ sơ.",
        },
        {
          key: "b",
          text: "Về phòng lấy bản sao và túi đồ rồi rời cung theo hành lang chính; giữ một bộ hồ sơ dự phòng dù phải đi qua đoạn không có nhân chứng.",
          deathFactions: ["BLACK", "NEUTRAL"],
          fallbackDelta: -10,
          deathReasons: {
            BLACK: "Bất cẩn quay lại điểm mù, bị dính bẫy trong phòng riêng.",
            NEUTRAL: "Do dự phút chót, bị kẹt lại khi cung cấm đóng cửa và bị hại.",
          },
        },
        {
          key: "c",
          text: "Mang hồ sơ niêm kín theo lối vòng đã khảo sát tới nơi có người bảo vệ; xác nhận người nhận tại đó rồi mới mở hồ sơ để bàn giao.",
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
