import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { 
  Heart, 
  Sparkles, 
  Share2, 
  Info, 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Award
} from "lucide-react";
import { EmotionType, PersonaType, DailyLog, Accessory } from "./types";
import MallangiCharacter from "./components/MallangiCharacter";
import MindReport from "./components/MindReport";
import MallangiStore from "./components/MallangiStore";
import { playSquishSound, playWaxFractureSound, playBubblePopSound, playCustomEmotionSound, playCustomAsmrSound } from "./utils/audio";

// Pre-populated local history logs to feed the calendar visually
const PRE_POPULATED_LOGS: DailyLog[] = [
  {
    date: "2026-06-02",
    primaryEmotion: "happy",
    clickCounts: { 9: 10, 14: 15, 20: 8 },
    totalClicks: 33,
    journal: "날씨가 맑아서 기분이 아주 상쾌했던 날! 말랑이도 온종일 노란색으로 행복한 별을 터트렸답니다."
  },
  {
    date: "2026-06-05",
    primaryEmotion: "default",
    clickCounts: { 10: 5, 11: 4, 15: 12, 18: 3 },
    totalClicks: 24,
    journal: "무난무난한 주말 휴일! 소파에 누워 말랑이를 쪼물쪼물거리니 세상 걱정이 다 사라졌습니다."
  },
  {
    date: "2026-06-10",
    primaryEmotion: "sad",
    clickCounts: { 8: 12, 13: 15, 21: 28 },
    totalClicks: 55,
    journal: "약속이 취소되어 조금 외로웠던 밤.. 파란 말랑이 볼을 쭈욱 늘렸더니 뚝뚝 떨어지는 눈물이 내 마음 같았습니다."
  },
  {
    date: "2026-06-15",
    primaryEmotion: "angry",
    clickCounts: { 14: 35, 15: 20, 19: 15 },
    totalClicks: 70,
    journal: "업무 수치가 꼬여서 쒸익쒸익 폭발할 뻔했던 오후! 분노의 말랑이 꼬집기로 빨갛게 달아오른 화를 겨우 식혔네요."
  },
  {
    date: "2026-06-18",
    primaryEmotion: "anxious",
    clickCounts: { 11: 18, 14: 25, 17: 12 },
    totalClicks: 55,
    journal: "중요한 발표를 앞두고 온몸이 사르르 떨리고 오들오들 불안했지만, 보라색 말랑이를 쓰다듬으며 마음의 안정을 찾았어요."
  },
  {
    date: "2026-06-20",
    primaryEmotion: "happy",
    clickCounts: { 12: 15, 18: 30, 22: 40 },
    totalClicks: 85,
    journal: "좋은 피드백을 한가득 받은 날! 보너스 노란 별이 뿅뿅 터졌고, 말랑이와 함께 폴짝폴짝 뛰어오르고 싶었답니다!"
  },
  {
    date: "2026-06-22",
    primaryEmotion: "default",
    clickCounts: { 9: 6, 12: 5, 18: 15 },
    totalClicks: 26,
    journal: "주말을 앞두고 무거운 긴장이 풀리며 나른하게 말랑이의 하얗고 부드러운 볼을 주물렀습니다."
  }
];

// Details of the 5 visual emotional statuses of Mallangi
const EMOTIONS_DECK: { type: EmotionType; title: string; colorName: string; text: string; actionDesc: string }[] = [
  {
    type: "default",
    title: "구름떡",
    colorName: "포근한 백색",
    text: "말랑말랑 순둥순둥! 안정되고 부드러운 순백의 상태입니다.\n누를 때마다 볼살이 늘어납니다.",
    actionDesc: ""
  },
  {
    type: "sad",
    title: "시무룩",
    colorName: "흘러내린 청색",
    text: "눈물이 툭 툭! 계속 머리를 쓰다듬어 주면 방긋 힘을 낼 수 있어요",
    actionDesc: ""
  },
  {
    type: "angry",
    title: "흥흥",
    colorName: "이글거리는 적색",
    text: "잔뜩 토라졌어요. 불만이 가득하지만 함께 화를 내며 진정을 한답니다.",
    actionDesc: ""
  },
  {
    type: "anxious",
    title: "안절부절",
    colorName: "오들오들 자수정색",
    text: "가슴이 콩닥콩닥! 부드럽게 토닥이며 함께 두려움을 이겨내보아요.",
    actionDesc: ""
  },
  {
    type: "happy",
    title: "룰루랄라",
    colorName: "달콤한 레몬색",
    text: "기쁨이 가득해요! 해피 에너지를 함께 나누어요!",
    actionDesc: ""
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"interact" | "report" | "store">("interact");
  const [currentEmotionIdx, setCurrentEmotionIdx] = useState<number>(0);
  const currentEmotion = EMOTIONS_DECK[currentEmotionIdx].type;

  const [selectedPersona, setSelectedPersona] = useState<PersonaType>("pet");
  const [candyBalance, setCandyBalance] = useState<number>(250);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showTutorial, setShowTutorial] = useState<boolean>(true);
  const [completeCareTitle, setCompleteCareTitle] = useState<string>("");
  const [mallangiClickCount, setMallangiClickCount] = useState<number>(0);
  const [showSurveyModal, setShowSurveyModal] = useState<boolean>(false);
  const [surveyDisabled, setSurveyDisabled] = useState<boolean>(() => {
    return localStorage.getItem("mallangi_survey_done") === "true";
  });

  // Sound text notification alerts
  const [soundFeedback, setSoundFeedback] = useState<string>("");

  // Store lists
  const [accessories, setAccessories] = useState<Accessory[]>([
    {
      id: "ribbon",
      name: "🎀 빨간 보닛 리본 벨트",
      category: "body",
      price: 120,
      equipped: false,
      bought: false,
      styleOffset: { top: "71%", left: "37%", width: "65px", height: "35px" },
      image: `<svg viewBox="0 0 100 50" width="100%" height="100%"><path d="M10 25 C10 10, 45 10, 50 25 C55 10, 90 10, 90 25 C90 40, 55 40, 50 25 Z" fill="#EF4444" stroke="#7F1D1D" stroke-width="3.5"/><circle cx="50" cy="25" r="7.5" fill="#B91C1C"/><path d="M42 25 L25 45 M58 25 L75 45" stroke="#EF4444" stroke-width="6.5" stroke-linecap="round"/></svg>`
    },
    {
      id: "silk_hat",
      name: "🎩 신사 실크 스팀햇",
      category: "hat",
      price: 240,
      equipped: false,
      bought: false,
      styleOffset: { top: "-28px", left: "64px", width: "110px", height: "70px", rotate: "-6deg" },
      image: `<svg viewBox="0 0 100 60" width="100%" height="100%"><rect x="15" y="44" width="70" height="9" rx="4.5" fill="#1E293B" stroke="#0F172A" stroke-width="2"/><rect x="25" y="9" width="50" height="36" rx="3.5" fill="#1E293B" stroke="#0F172A" stroke-width="2"/><rect x="25" y="34" width="50" height="7" fill="#EF4444"/></svg>`
    },
    {
      id: "glasses",
      name: "🕶️ 힙스터 레트로 선글라스",
      category: "face",
      price: 180,
      equipped: false,
      bought: false,
      styleOffset: { top: "101px", left: "30px", width: "180px", height: "54px" },
      image: `<svg viewBox="0 0 100 30" width="100%" height="100%"><path d="M4 4 L44 4 L39 24 L8 24 Z M56 4 L96 4 L92 24 L61 24 Z" fill="#0F172A" stroke="#FFFFFF" stroke-width="2.5" rx="4"/><rect x="42" y="8" width="16" height="5.5" fill="#0F172A"/></svg>`
    },
    {
      id: "crown",
      name: "👑 번쩍이는 무지개 왕관",
      category: "hat",
      price: 500,
      equipped: false,
      bought: false,
      styleOffset: { top: "-33px", left: "75px", width: "90px", height: "65px" },
      image: `<svg viewBox="0 0 100 70" width="100%" height="100%"><path d="M10 60 L15 20 L35 45 L50 15 L65 45 L85 20 L90 60 Z" fill="#FBBF24" stroke="#D97706" stroke-width="4" stroke-linejoin="round"/><circle cx="15" cy="20" r="5" fill="#EF4444"/><circle cx="50" cy="15" r="5" fill="#3B82F6"/><circle cx="85" cy="20" r="5" fill="#10B981"/></svg>`
    },
    {
      id: "clover",
      name: "🍀 행운의 힐링 네잎클로버",
      category: "sticker",
      price: 100,
      equipped: false,
      bought: false,
      styleOffset: { top: "18px", left: "38px", width: "38px", height: "38px" },
      image: `<svg viewBox="0 0 40 40" width="100%" height="100%"><circle cx="14" cy="14" r="7.5" fill="#10B981"/><circle cx="26" cy="14" r="7.5" fill="#10B981"/><circle cx="14" cy="26" r="7.5" fill="#10B981"/><circle cx="26" cy="26" r="7.5" fill="#10B981"/><path d="M20 20 Q 20 38 12 36" stroke="#047857" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`
    },
    {
      id: "angel_wings",
      name: "👼 몽글몽글 아기천사 은날개",
      category: "sticker",
      price: 350,
      equipped: false,
      bought: false,
      styleOffset: { top: "75px", left: "-50px", width: "340px", height: "128px" },
      image: `<svg viewBox="0 0 320 120" width="100%" height="100%"><g fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M125 35 C110 20, 80 12, 55 18 C30 24, 20 42, 25 58 Q45 55, 65 42 Q95 38, 125 35 Z" /><path d="M95 42 Q50 48, 15 50 Q5 65, 20 78 C35 90, 60 75, 85 55 Z" /><path d="M105 50 Q65 60, 35 72 Q25 82, 40 90 C55 95, 80 80, 100 62 Z" /><path d="M115 58 Q85 70, 58 84 Q50 92, 65 96 C80 100, 100 85, 115 68 Z" /><path d="M130 30 C120 22, 100 20, 90 32 C85 40, 95 48, 110 42 Z" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="1.5" /></g><path d="M115 28 C105 18, 90 24, 85 36 M100 25 C90 18, 78 28, 75 40 M85 22 C75 16, 65 28, 65 42" stroke="#E2E8F0" stroke-width="2" fill="none" stroke-linecap="round" /><g fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M195 35 C210 20, 240 12, 265 18 C290 24, 300 42, 295 58 Q275 55, 255 42 Q225 38, 195 35 Z" /><path d="M225 42 Q270 48, 305 50 Q315 65, 300 78 C285 90, 260 75, 235 55 Z" /><path d="M215 50 Q255 60, 285 72 Q295 82, 280 90 C265 95, 240 80, 220 62 Z" /><path d="M205 58 Q235 70, 262 84 Q270 92, 255 96 C240 100, 220 85, 205 68 Z" /><path d="M190 30 C200 22, 220 20, 230 32 C235 40, 225 48, 210 42 Z" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="1.5" /></g><path d="M205 28 C215 18, 230 24, 235 36 M220 25 C230 18, 242 28, 245 40 M235 22 C245 16, 255 28, 255 42" stroke="#E2E8F0" stroke-width="2" fill="none" stroke-linecap="round" /></svg>`
    }
  ]);

  // ASMR states
  const [isASMR, setIsASMR] = useState<boolean>(false);
  const [asmrType, setAsmrType] = useState<string>("");
  const [asmrClicksRemaining, setAsmrClicksRemaining] = useState<number>(0);
  const [asmrClicksTotal, setAsmrClicksTotal] = useState<number>(0);

  // Manage logs from local storage or empty to start fresh based on actual user clicks
  const [logs, setLogs] = useState<DailyLog[]>(() => {
    try {
      const saved = localStorage.getItem("mallangi_logs");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [currentLog, setCurrentLog] = useState<DailyLog>(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return {
      date: todayStr,
      primaryEmotion: "default",
      clickCounts: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0, 13: 0, 14: 0, 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, 22: 0, 23: 0 },
      totalClicks: 0,
      journal: "오늘은 오순도순 말랑이를 쪼물거리며 감정을 조율하기 시작했습니다!"
    };
  });

  const [sessionClicks, setSessionClicks] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem("mallangi_session_clicks");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    // Start completely clean (0 clicks)
    return { default: 0, sad: 0, angry: 0, anxious: 0, happy: 0 };
  });

  useEffect(() => {
    localStorage.setItem("mallangi_session_clicks", JSON.stringify(sessionClicks));
  }, [sessionClicks]);

  useEffect(() => {
    localStorage.setItem("mallangi_logs", JSON.stringify(logs));
  }, [logs]);

  // Track clicks & give candy points
  const handleMallangiSquish = () => {
    const hasActiveASMR = isASMR && asmrClicksRemaining > 0;

    // Play actual physical synthesized rubber gummy squish sound only if there is no active wax/bubble coating left
    if (!hasActiveASMR) {
      if (soundEnabled) {
        playCustomEmotionSound(currentEmotion, playSquishSound);
      }
    }

    // Satisfying rubbery gummy squishy sound cues
    const rubberSquishSFX = [
      "쫀득쫀득~! 🍬",
      "꾸우우욱- 꾹! 🤍",
      "말랑말랑~! 🙌",
      "뽀드득- 쫀득! 🫧",
      "쫘아아악- 쪼물! 🍬",
      "구구꾹- 찰떡! 🤍",
      "쫀득- 뽀용! ✨"
    ];
    const baseRubber = rubberSquishSFX[Math.floor(Math.random() * rubberSquishSFX.length)];
    let sfx = baseRubber;

    let asmrCompletedFlag = false;
    let nextAsmrType = "";

    if (isASMR) {
      if (asmrType === "polish") {
         // Play actual crystalline wax shatter sizzle SFX
         if (soundEnabled) {
           playCustomAsmrSound("wax", playWaxFractureSound);
         }

         const polishSFX = [
           "파사삭! 💎",
           "바삭!! 💎",
           "파사사삭...✨",
           "와작- 파삭! 💎",
           "사그락 사그락 💎"
         ];
         sfx = `${baseRubber} ${polishSFX[Math.floor(Math.random() * polishSFX.length)]}`;
      } else {
         // Play actual soap bubble pop SFX
         if (soundEnabled) {
           playCustomAsmrSound("bubble", playBubblePopSound);
         }

         const spaSFX = [
           "뽁뽁! 🫧",
           "톡! 🫧",
           "뽁!! 🫧",
           "에어캡 뽁! 🫧",
           "뽀글 톡톡! 🫧"
         ];
         sfx = `${baseRubber} ${spaSFX[Math.floor(Math.random() * spaSFX.length)]}`;
      }

      const nextVal = Math.max(0, asmrClicksRemaining - 1);
      setAsmrClicksRemaining(nextVal);
      if (nextVal === 0 && asmrClicksRemaining > 0) {
        asmrCompletedFlag = true;
        nextAsmrType = asmrType;
      }
    } else {
      let emotionSfx = "";
      if (currentEmotion === "sad") emotionSfx = " (훌쩍훌쩍...) 💧";
      if (currentEmotion === "angry") emotionSfx = " (부르르.. 쒸익!) 💢";
      if (currentEmotion === "anxious") emotionSfx = " (오들오들...) 💦";
      if (currentEmotion === "happy") emotionSfx = " (삐릭- 삐리릭!) 💛";
      sfx = `${baseRubber}${emotionSfx}`;
    }
    
    setSoundFeedback(sfx);
    setTimeout(() => setSoundFeedback(""), 800);

    // Update candy points balance
    setCandyBalance((prev) => prev + 1);

    // Track click count for the survey popup
    if (!surveyDisabled) {
      setMallangiClickCount((prevCount) => {
        const nextCount = prevCount + 1;
        if (nextCount >= 10) {
          setShowSurveyModal(true);
        }
        return nextCount;
      });
    }

    if (asmrCompletedFlag) {
      setIsASMR(false);
      setAsmrType("");
      setAsmrClicksRemaining(0);
      setAsmrClicksTotal(0);
      
      // Award generous 50 candy coins for completing the care
      setCandyBalance((prev) => prev + 50);
      
      const careTitle = nextAsmrType === "polish" ? "🧴 실리콘 왁스 코팅 광택 케어" : "🧼 말랑 버블 에어캡 온천욕";
      setCompleteCareTitle(careTitle);
    }

    // Update current hour log
    const nowHour = new Date().getHours();
    setSessionClicks((prev) => {
      const currentVal = prev[currentEmotion] || 0;
      return {
        ...prev,
        [currentEmotion]: currentVal + 1
      };
    });

    setCurrentLog((prev) => {
      const updatedCounts = { ...prev.clickCounts };
      updatedCounts[nowHour] = (updatedCounts[nowHour] || 0) + 1;
      const newTotal = prev.totalClicks + 1;

      return {
        ...prev,
        clickCounts: updatedCounts,
        totalClicks: newTotal,
        primaryEmotion: currentEmotion
      };
    });
  };

  // Sync current log into total historical lists
  useEffect(() => {
    setLogs((prev) => {
      const filtered = prev.filter((l) => l.date !== currentLog.date);
      return [...filtered, { ...currentLog, primaryEmotion: currentEmotion }];
    });
  }, [currentLog, currentEmotion]);

  // Next or Previous switches (Slide mechanism)
  const handlePrevEmotion = () => {
    setCurrentEmotionIdx((prevIdx) => (prevIdx === 0 ? EMOTIONS_DECK.length - 1 : prevIdx - 1));
    triggerSwipeSFX();
  };

  const handleNextEmotion = () => {
    setCurrentEmotionIdx((prevIdx) => (prevIdx === EMOTIONS_DECK.length - 1 ? 0 : prevIdx + 1));
    triggerSwipeSFX();
  };

  const triggerSwipeSFX = () => {
    setSoundFeedback("샤리릭...✨");
    setTimeout(() => setSoundFeedback(""), 600);
  };

  // Buying
  const handleBuyAccessory = (id: string) => {
    const target = accessories.find((a) => a.id === id);
    if (!target) return;

    if (candyBalance < target.price) {
      alert("말랑 사탕 🍬이 부족합니다! 더 열심히 기분 전환용 터치/드래그를 하여 사탕을 모아보세요!");
      return;
    }

    setCandyBalance((prev) => prev - target.price);
    setAccessories((prev) =>
      prev.map((a) => (a.id === id ? { ...a, bought: true } : a))
    );
    setSoundFeedback("따링~! 🎉");
    setTimeout(() => setSoundFeedback(""), 700);
  };

  // Equipping
  const handleEquipAccessory = (id: string) => {
    setAccessories((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return { ...a, equipped: !a.equipped };
        }
        return a;
      })
    );
  };

  // Handle ASMR mini activity starts
  const handleStartASMR = (type: "polish" | "spa" | null) => {
    if (type === null) {
      setIsASMR(false);
      setAsmrType("");
      setAsmrClicksRemaining(0);
      setAsmrClicksTotal(0);
    } else {
      setIsASMR(true);
      setAsmrType(type);
      const limit = type === "polish" ? 12 : 15;
      setAsmrClicksRemaining(limit);
      setAsmrClicksTotal(limit);
      setActiveTab("interact"); // Redirect automatically to make interacting super accessible!
    }
  };

  const renderInteractView = (isDesktop: boolean) => {
    return (
      <div className="space-y-6 w-full flex flex-col items-center">
        {/* Introduction Box */}
        {showTutorial && (
          <div className="bg-gradient-to-r from-[#FF8B94] to-[#fFA6AF] text-white rounded-3xl p-4 shadow-md relative overflow-hidden border border-[#FFD1DC] w-full">
            <button 
              onClick={() => setShowTutorial(false)} 
              className="absolute top-2.5 right-3 text-white/80 hover:text-white font-sans text-xs"
            >
              오늘 그만보기 ✕
            </button>
            <p className="text-[10px] uppercase font-bold tracking-widest text-[#FFFDF2]/90 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 fill-current text-white/90" /> 
              {isDesktop ? "High Density Console" : "How to interact"}
            </p>
            <h3 className="text-xs font-bold mt-1.5 text-white">말랑 가이드</h3>
            <p className="text-[10px] leading-relaxed text-[#FFFDF2]/90 mt-1">
              말랑이는 당신의 감정을 흡수해 무럭무럭 자라납니다. 탭하며 디지털 촉각 경험을 경험해보세요!
            </p>
          </div>
        )}

        {/* ⚪ Interactive Main Mallangi Display Shell Card */}
        <div className="bg-white rounded-[40px] p-6 border border-[#E8E4D9] shadow-[0_12px_45px_rgba(0,0,0,0.015)] flex flex-col items-center justify-between min-h-[410px] relative w-full max-w-md">
          
          {/* Visual Title indicator showcasing Mallangi state */}
          <div className="text-center space-y-1 z-10 w-full">
            <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-[#FF8B94] bg-[#FFF5F5] px-2.5 py-1 rounded-md border border-[#FFD1DC]">
              {EMOTIONS_DECK[currentEmotionIdx].colorName} 메이트
            </span>
            <h2 className="text-base font-extrabold text-[#5D574F] pt-1.5">
              {EMOTIONS_DECK[currentEmotionIdx].title}
            </h2>
          </div>

          {/* The Character Component itself */}
          <div className="my-2 flex items-center justify-center">
            <MallangiCharacter
              emotion={currentEmotion}
              accessories={accessories}
              onSquish={handleMallangiSquish}
              isASMR={isASMR}
              asmrType={asmrType}
              asmrClicksRemaining={asmrClicksRemaining}
              asmrClicksTotal={asmrClicksTotal}
            />
          </div>

          {/* Slide indicator panel: description & interactive instructions */}
          <div className="text-center space-y-2 px-3 z-10">
            <p className="text-xs text-[#7A746B] font-medium leading-relaxed font-sans whitespace-pre-line">
              {EMOTIONS_DECK[currentEmotionIdx].text}
            </p>
            {EMOTIONS_DECK[currentEmotionIdx].actionDesc && (
              <p className="text-[10px] text-[#A89F91] bg-[#FAF8F2] border border-[#E8E4D9] py-1.5 px-3 rounded-2xl flex items-center justify-center gap-1 font-sans">
                <Info className="w-3 h-3 text-[#A89F91] select-none" />
                {EMOTIONS_DECK[currentEmotionIdx].actionDesc}
              </p>
            )}
          </div>

          {/* Slide Mode Selector: Horizontal swipe controller */}
          <div className="absolute inset-y-0 inset-x-2 flex items-center justify-between pointer-events-none">
            <button
              onClick={handlePrevEmotion}
              className="p-2.5 rounded-full bg-white/85 active:bg-[#FAF8F2] text-[#A89F91] active:text-[#5D574F] shadow-md border border-[#E8E4D9] hover:scale-105 transition-all pointer-events-auto"
              title="이전 기분 메이트"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextEmotion}
              className="p-2.5 rounded-full bg-white/85 active:bg-[#FAF8F2] text-[#A89F91] active:text-[#5D574F] shadow-md border border-[#E8E4D9] hover:scale-105 transition-all pointer-events-auto"
              title="다음 기분 메이트"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Bullet indicator showing selected mode page */}
          <div className="flex space-x-1.5 pt-1.5">
            {EMOTIONS_DECK.map((deck, idx) => (
              <button
                key={deck.type}
                onClick={() => {
                  setCurrentEmotionIdx(idx);
                  triggerSwipeSFX();
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentEmotionIdx ? "w-3.5 bg-[#FF8B94]" : "w-1.5 bg-gray-200"
                }`}
              />
            ))}
          </div>

        </div>

        {/* Total stress absorption counter today widget */}
        <div className="bg-[#FAF8F2] border-2 border-dashed border-[#E8E4D9] p-4 rounded-3xl flex items-center justify-between w-full max-w-md">
          <div className="flex items-center space-x-3">
            <span className="text-3xl select-none leading-none animate-bounce">🍬</span>
            <div className="text-left">
              <span className="text-[9px] text-[#A89F91] block uppercase font-bold tracking-wider">Today's Emotion Understood by Mallangi</span>
              <h4 className="text-xs font-bold text-[#5D574F]">오늘 말랑이가 이해한 당신의 감정</h4>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-extrabold text-[#5D574F] font-mono">{currentLog.totalClicks} 회</p>
            <span className="text-[9px] text-[#FF8B94] font-sans block pt-0.5">치유 캔디 획득 완료!</span>
          </div>
        </div>

        {/* Progress bar visual indicators from High Density styling */}
        <div className="w-full max-w-md grid grid-cols-4 gap-2 pt-2">
          <div className="h-1.5 bg-[#E8E4D9]/60 rounded-full overflow-hidden" title={`슬픔(시무룩) 터치: ${sessionClicks.sad || 0}회`}>
            <div className="h-full bg-[#88BFFE] transition-all duration-300" style={{ width: `${Math.min(100, sessionClicks.sad || 0)}%` }}></div>
          </div>
          <div className="h-1.5 bg-[#E8E4D9]/60 rounded-full overflow-hidden" title={`분노(흥흥) 터치: ${sessionClicks.angry || 0}회`}>
            <div className="h-full bg-[#FA758F] transition-all duration-300" style={{ width: `${Math.min(100, sessionClicks.angry || 0)}%` }}></div>
          </div>
          <div className="h-1.5 bg-[#E8E4D9]/60 rounded-full overflow-hidden" title={`불안(안절부절) 터치: ${sessionClicks.anxious || 0}회`}>
            <div className="h-full bg-[#B794FC] transition-all duration-300" style={{ width: `${Math.min(100, sessionClicks.anxious || 0)}%` }}></div>
          </div>
          <div className="h-1.5 bg-[#E8E4D9]/60 rounded-full overflow-hidden" title={`기쁨(룰루랄라) 터치: ${sessionClicks.happy || 0}회`}>
            <div className="h-full bg-[#FCD24E] transition-all duration-300" style={{ width: `${Math.min(100, sessionClicks.happy || 0)}%` }}></div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#FDFBF7] text-[#444444] flex flex-col justify-between selection:bg-rose-100 font-sans antialiased">
      <Analytics />
      <SpeedInsights />
      
      {/* 👑 Luxurious Cozy Top Navbar Drawer with High Density style */}
      <header className="sticky top-0 bg-[#FDFBF7]/85 backdrop-blur-xl border-b border-[#F0EDE5] z-50">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex items-center justify-between">
          
          <div className="flex items-center space-x-2">
            <div className="h-9 w-9 bg-[#FFB7B2] rounded-2xl flex items-center justify-center shadow-md">
              <span className="text-lg rotate-12 select-none">⚪</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-[#5D574F] leading-none tracking-tight">나의 말랑이 마음 연구소</h1>
              <span className="text-[9px] text-[#A89F91] uppercase tracking-widest block pt-0.5 font-semibold">감정 공감 메이트</span>
            </div>
          </div>

          {/* Candy Currency Balance display */}
          <div className="flex items-center space-x-2.5">
            <motion.div 
              className="bg-white border border-[#E8E4D9] px-3 py-1 rounded-full flex items-center space-x-1.5 shadow-sm"
              whileHover={{ scale: 1.05 }}
            >
              <span className="text-sm select-none">🍬</span>
              <span className="text-xs font-extrabold text-[#7A746B] font-mono">{candyBalance}</span>
            </motion.div>

            {/* Micro Audio Toggle helper */}
            <button
              onClick={() => {
                const nextEnabled = !soundEnabled;
                setSoundEnabled(nextEnabled);
                setSoundFeedback(nextEnabled ? "🔊 촉각 효과 알리미 켰음" : "🔇 촉각 효과 알리미 껐음");
                setTimeout(() => setSoundFeedback(""), 1200);
              }}
              className="p-1.5 rounded-full bg-white hover:bg-[#FAF8F2] text-[#A89F91] border border-[#E8E4D9] transition-all active:scale-95"
              title="촉각 효과음 소리 안내"
            >
              <Volume2 className={`w-3.5 h-3.5 ${soundEnabled ? "text-[#FF8B94]" : "text-gray-300"}`} />
            </button>
          </div>

        </div>
      </header>

      {/* 📱 Center-Focused Premium Dashboard Setup with Floating Bottom Navigation */}
      <div className="flex-1 flex flex-col overflow-y-auto w-full pb-24">
        
        {/* Main centered viewport: Active tab panel */}
        <main className="flex-1 flex flex-col justify-start items-center p-4 lg:p-6 select-none relative w-full max-w-2xl mx-auto">
          
          {/* Unified Dynamic Tab Rendering */}
          <div className="w-full">
            <AnimatePresence mode="wait">
              {activeTab === "interact" && (
                <motion.div
                  key="interact"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  {renderInteractView(true)}
                </motion.div>
              )}

              {activeTab === "report" && (
                <motion.div
                  key="report"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  <MindReport
                    logs={logs}
                    currentLog={currentLog}
                    selectedPersona={selectedPersona}
                    onChangePersona={setSelectedPersona}
                    candyBalance={candyBalance}
                    addCandy={(amt) => setCandyBalance((prev) => prev + amt)}
                    sessionClicks={sessionClicks}
                  />
                </motion.div>
              )}

              {activeTab === "store" && (
                <motion.div
                  key="store"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="w-full"
                >
                  <MallangiStore
                    accessories={accessories}
                    onBuyAccessory={handleBuyAccessory}
                    onEquipAccessory={handleEquipAccessory}
                    candyBalance={candyBalance}
                    addCandy={(amt) => setCandyBalance((prev) => prev + amt)}
                    onStartASMR={handleStartASMR}
                    isASMR={isASMR}
                    asmrType={asmrType}
                    asmrClicksRemaining={asmrClicksRemaining}
                    asmrClicksTotal={asmrClicksTotal}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </main>

      </div>

      {/* 🔮 Cupertino Floating Bottom Menu Bar (Active on both Desktop & Mobile) */}
      <footer className="fixed bottom-0 inset-x-0 bg-white/90 backdrop-blur-xl border-t border-[#F2EDE4]/70 z-50 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
        <div className="max-w-md mx-auto px-6 flex justify-between items-center text-center">
          
          <button
            onClick={() => {
              setActiveTab("interact");
            }}
            className="flex-1 flex flex-col items-center space-y-1 transition-all cursor-pointer text-gray-400 hover:text-gray-600"
            style={{ color: activeTab === "interact" ? "#FF8B94" : undefined, fontWeight: activeTab === "interact" ? "bold" : "normal" }}
          >
            <span className="text-xl">🏡</span>
            <span className="text-[10px] tracking-tight font-sans">메인 홈</span>
          </button>
          
          <button
            onClick={() => {
              setActiveTab("report");
            }}
            className="flex-1 flex flex-col items-center space-y-1 transition-all cursor-pointer text-gray-400 hover:text-gray-600"
            style={{ color: activeTab === "report" ? "#FF8B94" : undefined, fontWeight: activeTab === "report" ? "bold" : "normal" }}
          >
            <span className="text-xl">📊</span>
            <span className="text-[10px] tracking-tight font-sans">생각 리포트</span>
          </button>
          
          <button
            onClick={() => {
              setActiveTab("store");
            }}
            className="flex-1 flex flex-col items-center space-y-1 transition-all cursor-pointer text-gray-400 hover:text-gray-600"
            style={{ color: activeTab === "store" ? "#FF8B94" : undefined, fontWeight: activeTab === "store" ? "bold" : "normal" }}
          >
            <span className="text-xl">🛍️</span>
            <span className="text-[10px] tracking-tight font-sans">코디 및 ASMR</span>
          </button>

        </div>
      </footer>
      
      {/* 🌟 GORGEOUS ASMR COMPLETION MODAL */}
      <AnimatePresence>
        {completeCareTitle && (
          <div className="fixed inset-0 bg-[#3C3A36]/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] border border-[#E8E4D9] p-6 max-w-sm w-full shadow-2xl text-center space-y-4"
            >
              <div className="text-4xl animate-bounce">✨🧼🧴</div>
              <h3 className="text-base font-bold text-[#5D574F]">{completeCareTitle} 완료!</h3>
              <p className="text-xs text-[#7A746B] leading-relaxed">
                말랑이를 열심히 케어하여 코팅을 완벽하게 마쳤습니다!<br/>
                보답으로 보너스 촉촉 캔디 <span className="font-extrabold text-[#FF8B94]">+50 🍬</span>가 지급되었습니다!
              </p>
              <button
                onClick={() => setCompleteCareTitle("")}
                className="w-full py-2.5 bg-[#FF8B94] text-white font-bold text-xs rounded-full shadow-md hover:bg-[#FFA6AF] transition-all cursor-pointer"
              >
                고마워, 말랑아! 💖
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 📝 MALLANGI PRE-REGISTRATION LANDING MODAL */}
      <AnimatePresence>
        {showSurveyModal && (
          <div className="fixed inset-0 bg-[#3C3A36]/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-[32px] border border-[#E8E4D9] p-6 max-w-sm w-full shadow-2xl text-center space-y-4"
            >
              <div className="text-4xl animate-pulse">🍬✨🎈</div>
              <h3 className="text-base font-extrabold text-[#5D574F]">말랑말랑이 좋았다면?</h3>
              <p className="text-xs text-[#7A746B] leading-relaxed">
                지금 바로 <span className="font-extrabold text-[#FF8B94]">베타버전 사전예약</span>해 보세요!<br/>
                손끝 시원한 말랑이와의 교감이 스마트폰 앱으로 곧 찾아옵니다.
              </p>
              <div className="flex flex-col gap-2 pt-2">
                <a
                  href="https://plugin-fluid-84693053.figma.site/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setShowSurveyModal(false);
                    setMallangiClickCount(0);
                  }}
                  className="w-full py-2.5 bg-[#FF8B94] text-white font-sans font-bold text-xs rounded-full shadow-md hover:bg-[#FFA6AF] transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 animate-bounce hover:animate-none"
                >
                  <span>사전예약 하러가기 💌</span>
                </a>
                <button
                  onClick={() => {
                    setShowSurveyModal(false);
                    setMallangiClickCount(0);
                    setSurveyDisabled(true);
                    localStorage.setItem("mallangi_survey_done", "true");
                  }}
                  className="w-full py-2.5 bg-[#E1F5E8] hover:bg-[#D0EFE0] text-[#2E7D4E] border border-[#C5EBCE] font-sans font-bold text-xs rounded-full transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  이미 신청했어요 ✨
                </button>
                <button
                  onClick={() => {
                    setShowSurveyModal(false);
                    setMallangiClickCount(0);
                  }}
                  className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-500 font-sans font-bold text-xs rounded-full transition-all cursor-pointer"
                >
                  나중에 하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

