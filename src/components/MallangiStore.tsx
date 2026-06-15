import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, ShoppingBag, Palette, Sparkle, Heart, Scissors, Check, Play, Droplet, ArrowRight } from "lucide-react";
import { Accessory, ASMRActivity } from "../types";

interface MallangiStoreProps {
  accessories: Accessory[];
  onBuyAccessory: (id: string) => void;
  onEquipAccessory: (id: string) => void;
  candyBalance: number;
  addCandy: (amount: number) => void;
  onStartASMR: (type: "polish" | "spa" | null) => void;
  isASMR?: boolean;
  asmrType?: string;
  asmrClicksRemaining?: number;
  asmrClicksTotal?: number;
}

const ASMR_ACTIVITIES: ASMRActivity[] = [
  {
    id: "asmr_polish",
    name: "🧴 실리콘 왁스 코팅 정밀 광택 케어",
    price: 80,
    desc: "서걱서걱... 보드라운 실리콘 전용 왁스를 고르게 펴 발라 말랑이 몸 표면의 미세 먼지를 닦아내고 불투명했던 보디에 화사한 하이글로시 광택 보습막을 씌웁니다! 가볍게 주물러서 깨트리면 완성!",
    icon: "🧴",
    durationMs: 4000
  },
  {
    id: "asmr_spa",
    name: "🧼 말랑 버블 황토 온천욕",
    price: 150,
    desc: "퐁퐁퐁... 천연 온천수 거품으로 온 마음의 스트레스 찌꺼기를 세밀하게 스크럽하고, 하트 거품을 터뜨려 뽀송뽀송하고 더 말랑거리는 피부 탄성을 극대화시켜 줍니다. 에어캡 거품을 다 터뜨리면 완성!",
    icon: "🧼",
    durationMs: 5000
  }
];

export default function MallangiStore({
  accessories,
  onBuyAccessory,
  onEquipAccessory,
  candyBalance,
  addCandy,
  onStartASMR,
  isASMR = false,
  asmrType = "",
  asmrClicksRemaining = 0,
  asmrClicksTotal = 0
}: MallangiStoreProps) {
  const [activeTab, setActiveTab] = useState<"items" | "asmr">("asmr");

  const startAsmrCare = (activity: ASMRActivity) => {
    if (candyBalance < activity.price) {
      alert("말랑 사탕 🍬이 부족합니다! 말랑이를 쓰다듬고 주물러서 사탕을 마저 모아보세요!");
      return;
    }

    addCandy(-activity.price);
    onStartASMR(activity.id === "asmr_polish" ? "polish" : "spa");
  };

  return (
    <div className="space-y-6 pb-20 font-sans">
      
      {/* Tab Select Pill Slider */}
      <div className="flex bg-[#F2EDE4]/50 p-1 rounded-2xl border border-[#F2EDE4]/20">
        <button
          onClick={() => {
            setActiveTab("asmr");
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === "asmr"
              ? "bg-white text-[#3C3A36] shadow-sm font-extrabold"
              : "text-[#7A756D] hover:text-[#3C3A36]"
          }`}
        >
          <Scissors className="w-3.5 h-3.5 text-rose-500" />
          <span>왁스 & 팩 미용 ASMR</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("items");
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
            activeTab === "items"
              ? "bg-white text-[#3C3A36] shadow-sm font-extrabold"
              : "text-[#7A756D] hover:text-[#3C3A36]"
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 text-amber-500" />
          <span>말랑이 분장실</span>
        </button>
      </div>

      {activeTab === "items" ? (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-[#F2EDE4]/50 space-y-1">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">deco room</h3>
            <h2 className="text-base font-semibold text-[#3C3A36]">말랑이 분장실</h2>
            <p className="text-xs text-[#7A756D] leading-relaxed">
              말랑 사탕으로 나만의 스타일로 꾸며보세요! 구매 후 착용 버튼을 누르면 메인 로비에 실시간으로 반영됩니다.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {accessories.map((acc) => {
              const statusLabel = acc.equipped ? "착용 해제" : "착용하기";
              return (
                <div
                  key={acc.id}
                  className={`bg-white rounded-3xl p-4 border transition-all duration-300 flex flex-col items-center justify-between text-center relative ${
                    acc.equipped 
                      ? "border-amber-400 bg-amber-50/10 shadow-md scale-102" 
                      : acc.bought 
                      ? "border-gray-200" 
                      : "border-[#F2EDE4]/60 hover:border-amber-200"
                  }`}
                >
                  {/* Equipped status ribbon */}
                  {acc.equipped && (
                    <span className="absolute top-2 right-2 bg-amber-400 text-[8px] text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-95 flex items-center gap-0.5 shadow-sm">
                      <Check className="w-2.5 h-2.5" /> ON
                    </span>
                  )}

                  {/* SVG Item Icon Preview Drawing */}
                  <div
                    className="w-20 h-20 bg-gradient-to-br from-[#FCFAF5] to-[#F5F2EA] rounded-2xl flex items-center justify-center p-3 mb-3 relative overflow-hidden ring-4 ring-offset-2 ring-transparent group-hover:ring-[#EBE1CE]/30"
                    dangerouslySetInnerHTML={{ __html: acc.image }}
                  />

                  <div className="space-y-1 w-full truncate">
                    <span className="text-xs font-bold text-[#3C3A36] block truncate">
                      {acc.name}
                    </span>
                    <span className="text-[10px] text-gray-400 block pb-1.5">
                      {acc.category === "hat" ? "🎩 모자 헤드웨어" : acc.category === "face" ? "👓 아이웨어 페이스" : acc.category === "body" ? "🎀 바디 장식" : "🍀 스티커 소품"}
                    </span>
                  </div>

                  {acc.bought ? (
                    <button
                      onClick={() => onEquipAccessory(acc.id)}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                        acc.equipped
                          ? "bg-slate-800 text-white shadow-sm active:bg-slate-900"
                          : "bg-amber-100 hover:bg-amber-200 text-amber-800"
                      }`}
                    >
                      {statusLabel}
                    </button>
                  ) : (
                    <button
                      onClick={() => onBuyAccessory(acc.id)}
                      disabled={candyBalance < acc.price}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1 ${
                        candyBalance >= acc.price
                          ? "bg-amber-400 hover:bg-amber-500 text-white active:scale-97 shadow-sm"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <span>🍬 {acc.price}</span>
                      <span className="text-[10px] font-normal">구매</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-3xl border border-[#F2EDE4]/50 space-y-1">
            <h3 className="text-xs font-bold text-rose-400 uppercase tracking-widest">ASMR Silicon Care Room</h3>
            <h2 className="text-base font-semibold text-[#3C3A36]">왁스 & 팩 관리 살롱 ASMR (촉각 힐링)</h2>
            <p className="text-xs text-[#7A756D] leading-relaxed">
              지저분해지거나 스트레스가 한계에 다다른 말랑이를 위해 ASMR 코팅/온천 소리 치료를 진행하세요. 닦아줄 때마다 사각 사각, 쫀득 쫀득 소리와 함께 미학적 가치가 상승합니다!
            </p>
          </div>

          <div className="space-y-3.5">
            {ASMR_ACTIVITIES.map((act) => {
              const matchesType = (act.id === "asmr_polish" && asmrType === "polish") || 
                                  (act.id === "asmr_spa" && asmrType === "spa");
              const playingThis = isASMR && matchesType;
              
              const clicksDone = asmrClicksTotal - asmrClicksRemaining;
              const asmrProgress = asmrClicksTotal > 0 ? (clicksDone / asmrClicksTotal) * 100 : 0;

              return (
                <div
                  key={act.id}
                  className={`bg-white rounded-3xl p-4 border border-[#F2EDE4]/80 space-y-3 relative overflow-hidden transition-all duration-300 ${
                    playingThis ? "ring-2 ring-rose-400 ring-offset-2 bg-rose-50/10 shadow-md" : ""
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl p-2 bg-rose-50 rounded-2xl border border-rose-100 select-none block leading-none">
                        {act.icon}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 leading-tight">
                          {act.name}
                        </h4>
                        <span className="text-[10px] text-rose-500 font-bold block pt-1">
                          소모량: 🍬 {act.price} 개
                        </span>
                      </div>
                    </div>

                    {!isASMR && (
                      <button
                        onClick={() => startAsmrCare(act)}
                        disabled={candyBalance < act.price}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1 ${
                          candyBalance >= act.price
                            ? "bg-rose-500 hover:bg-rose-600 text-white shadow-sm active:scale-97"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>시작하기</span>
                      </button>
                    )}

                    {playingThis && (
                      <span className="bg-rose-100 text-rose-700 text-[10px] font-extrabold px-2.5 py-1 rounded-xl animate-pulse">
                        현재 진행 중 ⚡
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed font-sans">
                    {act.desc}
                  </p>

                  {/* Satisfying scrubbing action loader bar */}
                  {playingThis && (
                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between items-center text-[10px] text-rose-600 font-bold">
                        <span className="flex items-center gap-1">
                          <Droplet className="w-3 h-3 text-rose-500 fill-rose-300 animate-spin" /> 
                          {act.id === "asmr_polish" 
                            ? "빛이 나도록 말랑이를 클릭해 왁스 쉘을 깨트려주세요!" 
                            : "에어캡 거품을 손 끝으로 뽁뽁 터뜨려보세요!"}
                        </span>
                        <span>{Math.round(asmrProgress)}% ({clicksDone}/{asmrClicksTotal}회)</span>
                      </div>
                      
                      {/* Interactive Rub Track container */}
                      <div className="h-7 w-full border border-rose-200 bg-rose-50/30 rounded-xl relative overflow-hidden flex items-center justify-center">
                        <div
                          className="absolute h-full left-0 top-0 bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-300"
                          style={{ width: `${asmrProgress}%` }}
                        />
                        <span className="absolute z-10 text-[10px] text-slate-700 font-extrabold select-none flex items-center gap-1">
                          👉 메인 화면의 말랑이를 직접 문지르고 주무르세요! <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  )}

                  {!playingThis && isASMR && (
                    <div className="text-[10px] text-gray-400 bg-gray-50 p-2 rounded-xl text-center">
                      다른 케어가 이미 활성화되어 있습니다. 현재 진행 중인 케어를 마친 후 시작할 수 있어요!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
