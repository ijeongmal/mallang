export type EmotionType = "default" | "sad" | "angry" | "anxious" | "happy";

export interface EmotionConfig {
  type: EmotionType;
  name: string;
  color: string;
  borderColor: string;
  innerGlow: string;
  cheekColor: string;
  shadowColor: string;
  desc: string;
  feeling: string;
}

export interface Accessory {
  id: string;
  name: string;
  category: "hat" | "face" | "body" | "sticker";
  price: number;
  image: string; // inline SVG or description
  bought: boolean;
  equipped: boolean;
  styleOffset: {
    top?: string;
    left?: string;
    width?: string;
    height?: string;
    rotate?: string;
  };
}

export interface ASMRActivity {
  id: string;
  name: string;
  price: number;
  desc: string;
  icon: string;
  durationMs: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  primaryEmotion: EmotionType;
  clickCounts: { [hour: number]: number };
  totalClicks: number;
  journal?: string;
}

export type PersonaType = "pet" | "older_sister" | "parents" | "genius";

export interface PersonaConfig {
  type: PersonaType;
  title: string;
  avatar: string;
  greeting: string;
  accent: string;
}
