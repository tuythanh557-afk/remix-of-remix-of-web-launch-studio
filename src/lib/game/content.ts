// Client-safe game content and view types. Nothing here may reveal hidden factions,
// scoring or the culprit: those live in rules.server.ts.

export type PublicRole = {
  roleId: number;
  title: string;
  shortTitle: string;
  accent: string;
  robe: string;
  memory: string;
  npcStatement: string;
  npcNote: string;
  glyph: "crown" | "shield" | "scale" | "flask" | "key" | "landmark";
};

export const CASE_SETTING = "Đại Tĩnh Triều · Năm Khang Ninh thứ 18";

export const CASE_BACKGROUND =
  "Vào đêm Trung Thu (giờ Hợi, 21h00–23h00), Hoàng Thái Hậu (Trương Thị) đột ngột băng hà tại tẩm điện Trường Lạc Cung ngay sau tiệc thưởng nguyệt riêng tư. Hoàng Thượng hạ lệnh phong tỏa nội cung, yêu cầu hoàn tất hồ sơ điều tra trước giờ Tý.";

export const CORONER_REPORT =
  "Thái Hậu không trúng độc qua đường miệng (ngân châm thử trà trong ấm không đổi màu đen). Tuy nhiên, đầu ngón tay cái bên phải có một vết xước rướm máu rất nhỏ, vùng da quanh vết xước thâm tím. Kết luận: Trúng kịch độc Hàn Tinh Thảo ngấm qua vết thương hở, kết hợp kích ứng hô hấp khiến tim ngừng đập tức thì.";

export const ROLES: PublicRole[] = [
  {
    roleId: 1,
    title: "Thục Quý Phi (Tô Cẩm Nghi)",
    shortTitle: "Thục Quý Phi",
    accent: "#9E4B47",
    robe: "#A85650",
    memory:
      "20h30 ta đến vấn an Thái Hậu, mang theo hộp phấn hoa cúc. Ta hận bà ta đã ép chết cha ta 10 năm trước, nhưng thứ ta bôi lên quai chén lẽ ra chỉ làm bà ta hôn mê.",
    npcStatement: "Bổn cung chỉ đến vấn an rồi lui về, hộp phấn hoa cúc là lễ vật bình thường.",
    npcNote:
      "Giọng điệu điềm tĩnh nhưng luôn giữ khoảng cách với bàn ngọc; tránh nhắc đến vết sứt trên quai chén.",
    glyph: "crown",
  },
  {
    roleId: 2,
    title: "Ngự Tiền Thị Vệ (Tiêu Mặc)",
    shortTitle: "Ngự Tiền Thị Vệ",
    accent: "#364F5E",
    robe: "#2B3F4D",
    memory:
      "20h50 ta rời vị trí đuổi theo bóng đen ở hậu viện. Trong tay áo ta từng giấu một lọ Hàn Tinh Thảo giống hệt thứ Ngỗ tác mô tả, nhưng giờ nó đã biến mất.",
    npcStatement:
      "Thuộc hạ nghe tiếng động lạ ở bụi trúc hậu viện nên rời vị trí 5 phút kiểm tra, không thấy ai.",
    npcNote:
      "Ánh mắt sắc lạnh, liên tục hướng sự nghi ngờ về phía Cung Nữ Tổng Quản và khung giờ 20h15.",
    glyph: "shield",
  },
  {
    roleId: 3,
    title: "Đại Lý Tự Khanh (Thẩm Thanh Sơn)",
    shortTitle: "Đại Lý Tự Khanh",
    accent: "#3E6B5C",
    robe: "#345C4E",
    memory:
      "Ta nhận mật chỉ điều tra cái chết của Thái Hậu. Ta phát hiện hồ sơ 22 năm trước về một đứa trẻ bị bỏ rơi ở Tô gia đã bị ai đó xé mất trang cuối.",
    npcStatement: "Hồ sơ đang được niêm phong, mọi người chỉ cần khai đúng thời gian có mặt.",
    npcNote: "Nghiêm nghị, đặt câu hỏi dồn dập vào kẽ hở thời gian giữa 20h15 và 20h50.",
    glyph: "scale",
  },
  {
    roleId: 4,
    title: "Thái Y Viện Phán (Lâm Vấn Thiên)",
    shortTitle: "Thái Y Viện Phán",
    accent: "#5A725E",
    robe: "#6C826D",
    memory:
      "21h05 ta phát hiện Thái Hậu tắt thở. Ta đã trộn Dạ Lai Hương vào lư trầm theo lệnh một đại thần để giúp bà dễ ngủ, nhưng không hề hay biết có độc.",
    npcStatement:
      "Thần vào bắt mạch lúc 21h05 thì Thái Hậu đã tắt thở, trong lư trầm chỉ có hương an thần.",
    npcNote:
      "Tay hơi run khi nhắc đến mùi hương Dạ Lai Hương, cố gắng khẳng định nguyên nhân là trúng phong.",
    glyph: "flask",
  },
  {
    roleId: 5,
    title: "Cung Nữ Tổng Quản (Lý Ma Ma)",
    shortTitle: "Cung Nữ Tổng Quản",
    accent: "#7A6A53",
    robe: "#8A7961",
    memory:
      "20h15 ta dâng trà. Ta đã tráo chén ngọc lành lấy chén sứt quai để đem bán cứu em trai. Nhìn vết sẹo bớt hình hoa mai trên vai Thục Quý Phi, ta bỗng thấy lạnh sống lưng.",
    npcStatement:
      "Lão nô dâng trà lúc 20h15 rồi đứng ngoài cửa, tuyệt đối không chạm vào gì khác.",
    npcNote:
      "Sắc mặt tái nhợt, hay giấu tay áo, phản ứng giật mình khi nhắc đến chén ngọc Bạch Cúc.",
    glyph: "key",
  },
  {
    roleId: 6,
    title: "Tể Tướng Quốc Công (Tạ Huyền)",
    shortTitle: "Tể Tướng Quốc Công",
    accent: "#B0853E",
    robe: "#966E30",
    memory:
      "19h30 ta gặp riêng Thái Hậu, nhắc lại chuyện đứa con gái thất lạc năm xưa và kế hoạch phế Thái Tử. Ta đã đốt mật thư trước khi rời đi.",
    npcStatement:
      "Lão phu tâu việc triều chính lúc 19h30 rồi về phủ, không liên quan chuyện hậu cung.",
    npcNote:
      "Cố tình tỏ ra uy nghiêm để át vía người thẩm vấn, né tránh nhắc đến chậu than đốt dở.",
    glyph: "landmark",
  },
];

/** A fresh permutation: every public role appears exactly once. */
export function shuffleRoleCards(): PublicRole[] {
  const deck = [...ROLES];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = deck[i];
    const other = deck[j];
    if (current && other) {
      deck[i] = other;
      deck[j] = current;
    }
  }
  return deck;
}

export const TIMELINE: { time: string; text: string }[] = [
  {
    time: "19h30",
    text: "Giờ Tuất sơ — Tể Tướng Quốc Công xin phép vào tẩm điện tâu việc mật, rời đi lúc 20h00.",
  },
  {
    time: "20h15",
    text: "Giờ Tuất chính — Cung Nữ Tổng Quản dâng trà Bạch Cúc lên bàn ngọc, sau đó lui ra ngoài cửa điện.",
  },
  {
    time: "20h20",
    text: "Giờ Tuất trung — Trạm Kiểm Tra Lễ Vật Tiền Điện giữ hộp phấn hoa cúc của Thục Quý Phi kiểm tra an toàn 5 phút trước khi đưa vào tẩm điện, tạo kẽ hở thời gian cho kẻ tráo độc đánh tráo bột trước 20h30.",
  },
  {
    time: "20h30",
    text: "Giờ Tuất mạt — Thục Quý Phi đến vấn an Thái Hậu, ngồi trò chuyện riêng khoảng 15 phút.",
  },
  {
    time: "20h50",
    text: "Ngự Tiền Thị Vệ nghe tiếng động lạ phía hậu viện, rời vị trí canh gác để kiểm tra 5 phút.",
  },
  {
    time: "21h05",
    text: "Giờ Hợi sơ — Thái Y Viện Phán vào bắt mạch định kỳ, phát hiện Hoàng Thái Hậu đã tắt thở.",
  },
];

export const TRAP_TITLES: Record<number, string> = {
  1: "Tờ sớ niêm phong sáp đen",
  2: "Hộp gấm lạ không nhãn (Nghi vật phẩm dược)",
};

export type PublicQuestion = {
  id: string;
  type: "BIG" | "SUB";
  stepLabel: string;
  locked: boolean;
  /** A public mandate, not the correct answer or hidden rescue draw. */
  forcedOptionIndex?: number;
  /** Consequence of an unlucky compulsory choice, never the private rescue draw. */
  coercionConsequence?: "injury" | "death";
  timer: number;
  title: string;
  prompt: string;
  /** Options in display order; the answer is sent as the index in this list. */
  options: string[];
};

export type PublicClue = {
  id: string;
  title: string;
  unlockStep: number;
  unlocked: boolean;
  isMine: boolean;
  text: string | null;
};

export type GameResult = {
  win: boolean;
  score: number;
  rank: "S" | "A" | "B" | null;
  deathReason: string | null;
  /** Server-sanitized summary; never contains plot details or the failed answer. */
  lossReason?: string | null;
};

export type GameView = {
  sessionId: string;
  guestName: string;
  roleId: number;
  /** 1..5: the big question the player is on. */
  bigIndex: number;
  question: PublicQuestion | null;
  /** Time left on the current question, by the server clock. */
  remainingMs: number;
  /** Pause before the current question's clock starts (after a light injury). */
  startsInMs: number;
  injured: boolean;
  clues: PublicClue[];
  trapsOpened: number[];
  trapNotes: { id: number; text: string }[];
  result: GameResult | null;
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  tag: string;
  win: boolean;
  score: number;
  rank: string | null;
  durationSec: number;
};

export type Leaderboard = { top: LeaderboardEntry[]; mine: LeaderboardEntry[] };

export function formatDuration(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}
