import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, RefreshCw, Calendar, MessageCircle, BarChart2, Heart, Sparkles, Smile } from "lucide-react";
import { EmotionType, PersonaType, DailyLog, PersonaConfig } from "../types";

interface MindReportProps {
  logs: DailyLog[];
  currentLog: DailyLog;
  selectedPersona: PersonaType;
  onChangePersona: (persona: PersonaType) => void;
  candyBalance: number;
  addCandy: (amount: number) => void;
  sessionClicks: Record<string, number>;
}

const PERSONAS: { [key in PersonaType]: PersonaConfig } = {
  pet: {
    type: "pet",
    title: "🧸 애착 메이트",
    avatar: "🧸",
    greeting: "오늘 너와 보낸 시간들 덕분에 온 몸이 몽글몽글해졌어. 지치고 외로울 때면 언제든 나를 꾹꾹 누르며 따뜻한 안정을 느껴봐!",
    accent: "text-amber-500 bg-amber-50 border-amber-200"
  },
  older_sister: {
    type: "older_sister",
    title: "👩‍🦰 든든한 언니/누나",
    avatar: "👩‍🦰",
    greeting: "힘들면 힘들다고 말을 하지, 꼭 이렇게 볼따구 주물럭거리며 참더라. 속 썩지 말고 훌훌 털어내. 언니(누나)가 항상 든든하게 네 편 서줄 테니까 걱정 붙들어 드셔!",
    accent: "text-rose-500 bg-rose-50 border-rose-200"
  },
  parents: {
    type: "parents",
    title: "🏡 세심한 부모님",
    avatar: "🏡",
    greeting: "우리 착하고 소중한 아이야, 살다 보면 힘에 부치는 날도 온단다. 그럴 때일수록 밥 제때 챙겨 먹고 마음도 꼭 쉬어 가면서 하렴. 넌 항상 잘 해내고 있고 귀하단다.",
    accent: "text-teal-600 bg-teal-50 border-teal-200"
  },
  genius: {
    type: "genius",
    title: "💫 수호별 메이트",
    avatar: "💫",
    greeting: "하늘 높은 곳에서 오직 너만을 따스히 지켜보고 있어. 네 마음의 날씨가 어두워질 때마다 반짝이는 별빛 아우라로 깊고 포근하게 수호해 줄게.",
    accent: "text-indigo-600 bg-indigo-50 border-indigo-200"
  }
};

const EMOTION_INFO: { [key in EmotionType]: { name: string; color: string; bg: string; icon: string } } = {
  default: { name: "평온함", color: "bg-[#EBE1CE]", bg: "bg-[#FFFDF3]", icon: "⚪" },
  sad: { name: "슬픔", color: "bg-[#88BFFE]", bg: "bg-[#E9F4FF]", icon: "💙" },
  angry: { name: "분노", color: "bg-[#FA758F]", bg: "bg-[#FFE9EE]", icon: "❤️" },
  anxious: { name: "불안", color: "bg-[#B794FC]", bg: "bg-[#F4EEFF]", icon: "💜" },
  happy: { name: "기쁨", color: "bg-[#FCD24E]", bg: "bg-[#FFFFFA]", icon: "💛" }
};

export default function MindReport({
  logs,
  currentLog,
  selectedPersona,
  onChangePersona,
  candyBalance,
  addCandy,
  sessionClicks
}: MindReportProps) {
  const [reportText, setReportText] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedDay, setSelectedDay] = useState<DailyLog | null>(null);
  const [showPersonaModal, setShowPersonaModal] = useState<boolean>(false);

  // Find the user's actual most clicked emotion
  const getMostClickedEmotion = (): EmotionType => {
    let maxEmo: EmotionType = "default";
    let maxVal = 0;
    const emotions: EmotionType[] = ["sad", "angry", "anxious", "happy"];
    emotions.forEach((emo) => {
      const val = sessionClicks[emo] || 0;
      if (val > maxVal) {
        maxVal = val;
        maxEmo = emo;
      }
    });
    return maxEmo;
  };

  const mostClicked = getMostClickedEmotion();

  // June 2026 dates generator for Calendar version monthly recap
  const generateMonthGrid = () => {
    // 2026-06 starts on Monday (1)
    const daysInMonth = 30;
    const startOffset = 1; // Monday offset
    const grid: { dayNum: number | null; log: DailyLog | null; fullDate: string | null }[] = [];

    // Empty cells for alignment before June 1st
    for (let i = 0; i < startOffset; i++) {
      grid.push({ dayNum: null, log: null, fullDate: null });
    }

    // Populate actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = day < 10 ? `0${day}` : `${day}`;
      const dateStr = `2026-06-${dayStr}`;
      
      // Match logs with dates
      let foundLog = logs.find((l) => l.date === dateStr);
      
      if (foundLog && foundLog.totalClicks > 0 && mostClicked !== "default") {
        // Dynamically reflect the user's actual favorite/most-clicked emotion color
        foundLog = {
          ...foundLog,
          primaryEmotion: mostClicked
        };
      } else if (dateStr === currentLog.date && currentLog.totalClicks > 0 && mostClicked !== "default") {
        // Today's actual active log, only color if clicked
        foundLog = {
          ...currentLog,
          primaryEmotion: mostClicked
        };
      } else {
        foundLog = null;
      }

      grid.push({
        dayNum: day,
        log: foundLog,
        fullDate: dateStr
      });
    }

    return grid;
  };

  const calendarGrid = generateMonthGrid();

  // Call server component to analyze stress using Gemini AI!
  const fetchMindReport = async () => {
    setLoading(true);
    setReportText("");
    try {
      // Collect emotion distributions from current log
      const clicks = Object.values(currentLog.clickCounts);
      const emotionCounts: { [key: string]: number } = {};
      logs.forEach((log) => {
        const emo = log.primaryEmotion;
        emotionCounts[emo] = (emotionCounts[emo] || 0) + log.totalClicks;
      });

      const response = await fetch("/api/gemini/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clicks,
          emotionCounts,
          persona: selectedPersona
        })
      });

      if (!response.ok) {
        throw new Error("서버와의 통신이 실패했습니다.");
      }

      const data = await response.json();
      setReportText(data.text);
      // Give 50🍬 sweet bonus candy for completing today's assessment!
      addCandy(50);
    } catch (err) {
      console.error(err);
      setReportText("음... 말랑이가 잠시 깊은 잠에 빠진 것 같아요! 아주 잠시만 기다렸다가 다시 시도해 주시면 마음의 안식처가 되어 드릴게요!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 font-sans">
      
      {/* 1. 최상단: 말랑 마음 캘린더 (6월 리캡) */}
      <div className="bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F2EDE4]/60 space-y-4">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-semibold text-[#3C3A36]">말랑 마음 캘린더 (6월 리캡)</h2>
        </div>
        
        <p className="text-xs text-[#7A756D] leading-relaxed">
          각 날짜 상자는 해당 날짜에 여러분이 "가장 많이 촉각 교감한 말랑이 감정의 색상"으로 가득 채워집니다. 마음의 계절 구름을 한눈에 살펴보세요.
        </p>

        {/* Weekly Day Header (In Korean) */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-gray-400 font-bold">
          <div>일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div>토</div>
        </div>

        {/* 35 Calendar Cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendarGrid.map((cell, idx) => {
            if (cell.dayNum === null) {
              return <div key={`empty-${idx}`} className="aspect-square bg-gray-50/20 rounded-xl" />;
            }

            const isToday = cell.fullDate === currentLog.date;
            
            // Assign colors based on logged emotion
            let bgStyle = "bg-[#FBF9F5]/40 hover:bg-[#F2EDE4]/30 border border-[#F2EDE4]/40";
            let emoIcon = "";
            let emotionName = "기록 없음";

            if (cell.log) {
              const info = EMOTION_INFO[cell.log.primaryEmotion];
              bgStyle = `${info.color} text-white shadow-[0_3px_8px_rgba(0,0,0,0.05)] border-transparent scale-100 hover:scale-[1.04]`;
              emoIcon = info.icon;
              emotionName = info.name;
            }

            return (
              <button
                key={`day-${cell.dayNum}`}
                onClick={() => {
                  if (cell.log) {
                    setSelectedDay(cell.log);
                  } else {
                    // Create placeholder so users can see visual information
                    setSelectedDay({
                      date: cell.fullDate || "",
                      primaryEmotion: "default",
                      clickCounts: {},
                      totalClicks: 0,
                      journal: "해당 날짜에는 아직 기분 기록이 저장되지 않았습니다. 말랑이를 가볍게 만지거나 드래그하며 교감을 이어가 보세요!"
                    });
                  }
                }}
                className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center transition-all duration-300 ${bgStyle} ${
                  isToday ? "ring-2 ring-amber-400 ring-offset-2 scale-102" : ""
                }`}
              >
                <span className={`text-[10px] font-bold ${cell.log ? "text-slate-800" : "text-[#7A756D]"}`}>
                  {cell.dayNum}
                </span>
                
                {cell.log && (
                  <span className="text-xs mt-1 animate-pulse" style={{ animationDuration: "3s" }}>
                    {emoIcon}
                  </span>
                )}

                {isToday && (
                  <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Day Detail modal below standard grid */}
        <AnimatePresence>
          {selectedDay && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-4 bg-[#FCFAF5] rounded-2xl border border-[#EBE1CE] text-xs space-y-3 relative"
            >
              <button
                onClick={() => setSelectedDay(null)}
                className="absolute top-2.5 right-3 text-gray-400 hover:text-gray-600 font-bold"
              >
                닫기 ✕
              </button>

              <div className="flex items-center space-x-2">
                <span className="font-bold text-sm text-[#47433B]">{selectedDay.date.replace("2026-", "")} 마음 분석</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EBE1CE] text-[#625E56]">
                  주요 기분: {EMOTION_INFO[selectedDay.primaryEmotion].name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-600">
                <div className="bg-white p-2 rounded-xl border border-[#F2EDE4] space-y-1">
                  <span className="text-gray-400">총 터치 교감</span>
                  <p className="font-bold text-sm text-slate-800">{selectedDay.totalClicks}회</p>
                </div>
                <div className="bg-white p-2 rounded-xl border border-[#F2EDE4] space-y-1">
                  <span className="text-gray-400">스트레스 흡수 정도</span>
                  <p className="font-bold text-sm text-rose-500">
                    {selectedDay.totalClicks > 50 ? "높음 🌋" : selectedDay.totalClicks > 15 ? "보통 ☁️" : "원활 ☀️"}
                  </p>
                </div>
              </div>

              {selectedDay.journal ? (
                <p className="text-[#625E56] italic text-[11px] bg-white p-2.5 rounded-xl border border-[#F2EDE4]/60 leading-relaxed font-sans">
                  "{selectedDay.journal}"
                </p>
              ) : (
                <p className="text-[#625E56] italic text-[11px] bg-white p-2.5 rounded-xl border border-[#F2EDE4]/60 leading-relaxed font-sans">
                  "이 날은 촉각 교감을 통해 총 {selectedDay.totalClicks}회 말랑이를 조율해 주었습니다. 말랑이가 당신의 부드러운 손길을 흡수하여 마음속 {EMOTION_INFO[selectedDay.primaryEmotion].name} 지표를 가슴에 소중히 간직하고 있습니다!"
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. 중간: 오늘의 시간대별 터치 빈도 */}
      <div className="bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F2EDE4]/60 space-y-3">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-semibold text-[#3C3A36]">오늘의 시간대별 터치 빈도 (스트레스 척도)</h2>
        </div>
        <p className="text-xs text-[#7A756D] leading-relaxed">
          스트레스를 받거나 위로가 필요할 때 우리는 무의식적으로 말랑이를 쪼물거리게 됩니다. 시간대별 터치 횟수 그래프를 통해 나도 몰랐던 스트레스 시간대를 파악해 보세요.
        </p>

        {/* Graphical Representation of interactive clicks per day */}
        <div className="pt-3">
          <div className="flex items-end justify-between h-24 px-1 gap-1 border-b border-[#F2EDE4]">
            {Object.keys(currentLog.clickCounts).map((hourKey) => {
              const hour = parseInt(hourKey);
              const count = currentLog.clickCounts[hour] || 0;
              const maxCount = Math.max(...Object.values(currentLog.clickCounts), 1);
              const percent = (count / maxCount) * 100;
              
              // Segment labeling
              const isPeak = count > 0 && count === maxCount;

              return (
                <div key={hour} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-1 bg-gray-800 text-white text-[9px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                    {hour}시: {count}회 터치
                  </div>

                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${percent * 0.8}%` }}
                    className={`w-full rounded-t-md transition-all duration-300 ${
                      isPeak 
                        ? "bg-amber-400 shadow-[0_4px_10px_rgba(245,158,11,0.3)]" 
                        : count > 0 
                        ? "bg-amber-200" 
                        : "bg-gray-100"
                    }`}
                  />
                  <span className="text-[8px] mt-1.5 text-gray-400 font-mono">
                    {hour === 0 ? "0시" : hour === 12 ? "12시" : hour === 18 ? "18시" : hour === 23 ? "23시" : ""}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between text-[10px] text-gray-500 pt-2 px-1">
            <span className="flex items-center gap-1">🔆 오전 수렴: {Object.entries(currentLog.clickCounts).filter(([h]) => parseInt(h) < 12).reduce((acc, [, v]) => acc + v, 0)}회</span>
            <span className="flex items-center gap-1">🌙 오후/밤 수렴: {Object.entries(currentLog.clickCounts).filter(([h]) => parseInt(h) >= 12).reduce((acc, [, v]) => acc + v, 0)}회</span>
            <span className="font-bold text-amber-500">누적: {currentLog.totalClicks}회</span>
          </div>
        </div>
      </div>

      {/* 🧾 마음 보고서 메인 헤더 & 페르소나 트리거 버튼 */}
      <div className="bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F2EDE4]/60 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span className="text-3xl select-none leading-none">{PERSONAS[selectedPersona].avatar}</span>
          <div>
            <span className="text-[10px] text-amber-600 font-bold uppercase tracking-wider font-mono">Current Persona</span>
            <h1 className="text-base font-bold text-[#3C3A36] flex items-center gap-1.5 leading-tight">
              말랑이 말투 설정: <span className="text-amber-700 font-semibold">{PERSONAS[selectedPersona].title.split(" ")[1]}</span>
            </h1>
          </div>
        </div>
        
        {/* 아주 직관적인 작은 세부 버튼 (말투 변경 💬) */}
        <button
          onClick={() => setShowPersonaModal(true)}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#FBF9F5] hover:bg-amber-50 active:scale-95 text-[#625E56] border border-[#ECE6DA] text-xs font-semibold rounded-2xl shadow-sm transition-all cursor-pointer"
        >
          <span>말투 변경 💬</span>
        </button>
      </div>

      {/* Selected Persona Welcome Card (Cozy reactive bubble) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedPersona}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          className={`p-4 rounded-3xl border text-xs leading-relaxed flex items-start space-x-3.5 shadow-sm ${PERSONAS[selectedPersona].accent}`}
        >
          <span className="text-2xl leading-none select-none">{PERSONAS[selectedPersona].avatar}</span>
          <div className="space-y-1">
            <span className="font-bold text-[11px] block text-gray-800">
              {PERSONAS[selectedPersona].title}의 다정한 한마디
            </span>
            <p className="text-gray-700 font-sans italic">
              "{PERSONAS[selectedPersona].greeting}"
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* 3. 최하단: 말랑 주별 기분 리포트 */}
      <div className="bg-white rounded-3xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#F2EDE4]/60 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-100" />
            <h2 className="text-base font-semibold text-[#3C3A36]">말랑 주별 기분 리포트</h2>
          </div>
          
          <button
            onClick={fetchMindReport}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#FBF9F5] active:bg-[#F2EDE4] border border-[#EBE1CE] text-xs font-semibold rounded-xl text-[#625E56] transition-all"
          >
            {loading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-100" />}
            <span>주별 분석 생성하기 (50🍬지급)</span>
          </button>
        </div>

        {/* Dynamic Loading/Empty or Rendered Mind Review Letter */}
        <div className="bg-gradient-to-br from-[#FCFAF5] to-[#F5F2EA] rounded-2xl p-4 min-h-[140px] flex flex-col justify-center relative overflow-hidden border border-[#ECE6DA]/50">
          
          {loading ? (
            <div className="text-center space-y-3 py-4 z-10 flex flex-col items-center">
              <motion.div
                animate={{ scale: [1, 1.15, 0.9, 1.05, 1], rotate: [0, 5, -5, 3, 0] }}
                transition={{ repeat: Infinity, duration: 1.8 }}
                className="text-4xl filter drop-shadow-md select-none"
              >
                ⚪
              </motion.div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#625E56] animate-pulse">말랑이가 한 주간 그대의 소중한 감정 흐름을 차분하게 분석하고 있습니다...</p>
                <p className="text-[10px] text-gray-400">"시간대별 데이터와 주간 감정 상태 통합 분석 중"</p>
              </div>
            </div>
          ) : reportText ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3 z-10"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider flex items-center gap-1">
                  <Heart className="w-3 h-3 fill-amber-300 stroke-none" /> WEEKLY INSIGHTS
                </span>
                <span className="text-[10px] text-gray-400">작성한 이 주간 지표 메일은 영구 저장됩니다</span>
              </div>
              
              <p className="text-xs text-[#514D45] leading-relaxed font-sans font-medium whitespace-pre-wrap italic">
                {reportText}
              </p>

              <div className="pt-2 flex items-center justify-between border-t border-[#EBE1CE]/50">
                <span className="text-[10px] text-[#A69D91]">
                  지속적인 교감으로 더 쫀득쫀득하고 깊은 감정 조율을 시작해보세요!
                </span>
                <span className="text-xs font-bold text-amber-600 bg-amber-100/50 px-2 py-0.5 rounded-lg flex items-center gap-1 animate-bounce">
                  +50 🍬 보너스 수령!
                </span>
              </div>
            </motion.div>
          ) : (
            <div className="text-center py-6 space-y-2 z-10">
              <Smile className="w-8 h-8 mx-auto text-gray-300" />
              <p className="text-xs font-semibold text-[#8C8477]">
                아직 분석된 주간 기분 리포트가 없습니다!
              </p>
              <p className="text-[10px] text-[#A69D91]">
                우측 상단 "주별 분석 생성하기" 버튼을 눌러 한 주간의 기분 흐름과 감정을 해석해 보세요.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 🔮 Persona Choice Modal Popup Dialog */}
      <AnimatePresence>
        {showPersonaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop wrapper */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPersonaModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            
            {/* Modal Card content wrapper */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#F2EDE4]/60 z-10 relative space-y-4"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[#F2EDE4]/40">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">💬</span>
                  <h3 className="text-base font-bold text-[#3C3A36]">말랑이 말투(페르소나) 변경</h3>
                </div>
                <button
                  onClick={() => setShowPersonaModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-[#7A756D] leading-relaxed">
                마음에 와닿는 다정한 말투로 주간의 피드백 및 감정을 해석할 주체를 골라보세요 🍬
              </p>

              <div className="grid grid-cols-1 gap-2 border border-[#F2EDE4]/30 rounded-2xl p-1.5 max-h-[290px] overflow-y-auto bg-slate-50/50">
                {(["pet", "genius", "older_sister", "parents"] as PersonaType[]).map((pType) => {
                  const isSelected = selectedPersona === pType;
                  const pConfig = PERSONAS[pType];
                  return (
                    <button
                      key={pType}
                      onClick={() => {
                        onChangePersona(pType);
                        setTimeout(() => setShowPersonaModal(false), 200);
                      }}
                      className={`flex items-start p-3 rounded-xl border text-left transition-all duration-300 ${
                        isSelected
                          ? "border-amber-400 bg-amber-50/80 shadow-sm"
                          : "border-[#F5F0E6] bg-white hover:bg-[#FDFCF9] text-gray-500"
                      }`}
                    >
                      <span className="text-3xl mr-3 select-none">{pConfig.avatar}</span>
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <span className={`text-xs block font-bold ${isSelected ? "text-amber-800" : "text-gray-700"}`}>
                          {pConfig.title}
                        </span>
                        <p className="text-[10px] text-gray-500 truncate italic">
                          "{pConfig.greeting}"
                        </p>
                      </div>
                      {isSelected && (
                        <span className="text-amber-500 text-xs font-bold font-mono self-center ml-2">✓ 선택됨</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setShowPersonaModal(false)}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer"
                >
                  확인 및 닫기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
