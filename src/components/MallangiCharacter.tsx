import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue } from "motion/react";
import { EmotionType, Accessory } from "../types";
import { triggerHaptic, HAPTIC_PATTERNS } from "../utils/haptics";

// 12 interlocking irregular wax casing shards with sharp polygon breaks
const WAX_PIECES = [
  { id: 1, top: "-3%", left: "-3%", width: "42%", height: "30%", clipPath: "polygon(0 0, 100% 0, 75% 85%, 25% 100%, 0 70%)" },
  { id: 2, top: "-3%", left: "34%", width: "38%", height: "28%", clipPath: "polygon(0 0, 100% 0, 85% 95%, 15% 100%)" },
  { id: 3, top: "-3%", left: "64%", width: "40%", height: "32%", clipPath: "polygon(0 0, 100% 0, 100% 75%, 65% 100%, 25% 90%)" },
  { id: 4, top: "22%", left: "-5%", width: "38%", height: "32%", clipPath: "polygon(5% 0, 95% 15%, 85% 90%, 0 100%)" },
  { id: 5, top: "20%", left: "28%", width: "46%", height: "36%", clipPath: "polygon(10% 12%, 90% 5%, 80% 95%, 5% 85%)" },
  { id: 6, top: "24%", left: "66%", width: "39%", height: "30%", clipPath: "polygon(12% 5%, 100% 10%, 95% 90%, 0 85%)" },
  { id: 7, top: "46%", left: "-4%", width: "40%", height: "34%", clipPath: "polygon(0 15%, 88% 5%, 95% 95%, 15% 100%)" },
  { id: 8, top: "48%", left: "30%", width: "42%", height: "32%", clipPath: "polygon(10% 0, 90% 18%, 80% 100%, 5% 90%)" },
  { id: 9, top: "48%", left: "64%", width: "40%", height: "32%", clipPath: "polygon(5% 15%, 95% 0%, 100% 100%, 10% 85%)" },
  { id: 10, top: "72%", left: "-4%", width: "38%", height: "32%", clipPath: "polygon(10% 5%, 90% 0%, 75% 100%, 0% 100%)" },
  { id: 11, top: "73%", left: "28%", width: "45%", height: "31%", clipPath: "polygon(10% 10%, 95% 5%, 100% 100%, 0 100%)" },
  { id: 12, top: "72%", left: "65%", width: "39%", height: "32%", clipPath: "polygon(5% 0%, 95% 10%, 100% 100%, 20% 100%)" },
];

// Coordinate presets for satisfying tactile spa bubble pop caps (approx. 15 bubbles)
const SPA_BUBBLES = [
  { id: 1, top: "10%", left: "18%", size: 30 },
  { id: 2, top: "12%", left: "48%", size: 24 },
  { id: 3, top: "14%", left: "74%", size: 28 },
  { id: 4, top: "28%", left: "12%", size: 26 },
  { id: 5, top: "25%", left: "52%", size: 28 },
  { id: 6, top: "32%", left: "80%", size: 22 },
  { id: 7, top: "48%", left: "8%", size: 32 },
  { id: 8, top: "45%", left: "45%", size: 25 },
  { id: 9, top: "52%", left: "76%", size: 28 },
  { id: 10, top: "68%", left: "16%", size: 24 },
  { id: 11, top: "72%", left: "48%", size: 30 },
  { id: 12, top: "70%", left: "74%", size: 26 },
  { id: 13, top: "82%", left: "30%", size: 20 },
  { id: 14, top: "80%", left: "62%", size: 22 },
  { id: 15, top: "40%", left: "28%", size: 24 },
];

interface MallangiCharacterProps {
  emotion: EmotionType;
  accessories: Accessory[];
  onSquish?: () => void;
  isASMR?: boolean;
  asmrType?: string;
  asmrClicksRemaining?: number;
  asmrClicksTotal?: number;
}

export default function MallangiCharacter({
  emotion,
  accessories,
  onSquish,
  isASMR = false,
  asmrType = "",
  asmrClicksRemaining = 0,
  asmrClicksTotal = 0,
}: MallangiCharacterProps) {
  const [isPressing, setIsPressing] = useState(false);
  const [floatingParticles, setFloatingParticles] = useState<{ id: number; x: number; y: number; scale: number; type: string }[]>([]);

  // ASMR click spatial mappings
  const [shatteredWaxIds, setShatteredWaxIds] = useState<number[]>([]);
  const [poppedBubbleIds, setPoppedBubbleIds] = useState<number[]>([]);

  const containerRef = React.useRef<HTMLDivElement>(null);

  // Helper coordinate getters
  const getPieceCenter = (p: typeof WAX_PIECES[0]) => {
    return {
      x: parseFloat(p.left) + parseFloat(p.width) / 2,
      y: parseFloat(p.top) + parseFloat(p.height) / 2
    };
  };

  const getBubbleCenter = (b: typeof SPA_BUBBLES[0]) => {
    return {
      x: parseFloat(b.left),
      y: parseFloat(b.top)
    };
  };

  // Synchronize internal active pieces state with parent's remaining click counter
  useEffect(() => {
    if (!isASMR || asmrType !== "polish") {
      setShatteredWaxIds([]);
      return;
    }
    const targetShatterCount = WAX_PIECES.length - asmrClicksRemaining;
    if (shatteredWaxIds.length !== targetShatterCount) {
      if (shatteredWaxIds.length < targetShatterCount) {
        const countToShatter = targetShatterCount - shatteredWaxIds.length;
        const available = WAX_PIECES.filter(p => !shatteredWaxIds.includes(p.id));
        const toAdd = available.slice(0, countToShatter).map(p => p.id);
        setShatteredWaxIds(prev => [...prev, ...toAdd]);
      } else {
        setShatteredWaxIds([]);
      }
    }
  }, [asmrClicksRemaining, isASMR, asmrType, asmrClicksTotal]);

  useEffect(() => {
    if (!isASMR || asmrType !== "spa") {
      setPoppedBubbleIds([]);
      return;
    }
    const targetPoppedCount = SPA_BUBBLES.length - asmrClicksRemaining;
    if (poppedBubbleIds.length !== targetPoppedCount) {
      if (poppedBubbleIds.length < targetPoppedCount) {
        const countToPop = targetPoppedCount - poppedBubbleIds.length;
        const available = SPA_BUBBLES.filter(b => !poppedBubbleIds.includes(b.id));
        const toAdd = available.slice(0, countToPop).map(b => b.id);
        setPoppedBubbleIds(prev => [...prev, ...toAdd]);
      } else {
        setPoppedBubbleIds([]);
      }
    }
  }, [asmrClicksRemaining, isASMR, asmrType, asmrClicksTotal]);

  // Spring physical system for whole-body gooey translation/tilt (keeps dragging beautiful!)
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const springX = useSpring(dragX, { stiffness: 160, damping: 12 });
  const springY = useSpring(dragY, { stiffness: 160, damping: 12 });

  // -------------------------------------------------------------
  // ELASTIC 2D VERTEX DEFORMATION ENGINE
  // -------------------------------------------------------------
  const N = 40; // Number of outline vertices for ultra-smooth dynamic deformation

  const getBaseRadius = (angle: number) => {
    // Math.PI / 2 is screen bottom (6 o'clock), -Math.PI / 2 is top (12 o'clock)
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    
    // Default circular base radius
    let r = 104;
    
    // Bottom-heavy shape formula to perfectly match Mallangi's cute round cheek & flat base profile
    if (sin > 0) {
      // Bulge out bottom-left and bottom-right corners
      const cornerBulge = Math.pow(sin, 1.2) * Math.pow(Math.abs(cos), 1.6) * 16.5;
      r += cornerBulge;
      
      // Flatten the very bottom base slightly
      const bottomFlatten = (1 - Math.abs(cos)) * 4.5;
      r += bottomFlatten;
    } else {
      // Taper the top gracefully
      const topTaper = Math.pow(Math.abs(sin), 1.4) * -13.5;
      r += topTaper;
    }
    
    // Aspect ratio styling (chubby flat layout)
    r = r * (1 + Math.abs(cos) * 0.05 - Math.abs(sin) * 0.02);
    
    return r;
  };

  // Base closed contour path for quick initialization
  const initialPath = React.useMemo(() => {
    const coords = [];
    for (let i = 0; i < N; i++) {
      const angle = (i * 2 * Math.PI) / N;
      const r = getBaseRadius(angle);
      const x = 120 + r * Math.cos(angle);
      const y = 115 + r * Math.sin(angle);
      coords.push({ x, y });
    }
    let p = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      p += ` L ${coords[i].x.toFixed(1)} ${coords[i].y.toFixed(1)}`;
    }
    p += " Z";
    return p;
  }, []);

  const [bodyPath, setBodyPath] = useState(initialPath);
  const [faceShift, setFaceShift] = useState({ x: 0, y: 0 });

  // Physics simulation refs
  const physicsRef = React.useRef({
    offsets: Array(N).fill(0),
    velocities: Array(N).fill(0),
    isPressing: false,
    touchAngle: 0,
    pointerStart: { x: 0, y: 0 },
    isDragging: false,
  });

  const buildPathString = (offsets: number[]) => {
    const coords = [];
    for (let i = 0; i < N; i++) {
      const angle = (i * 2 * Math.PI) / N;
      const r = getBaseRadius(angle) + offsets[i];
      const x = 120 + r * Math.cos(angle);
      const y = 115 + r * Math.sin(angle);
      coords.push({ x, y });
    }
    let path = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      path += ` L ${coords[i].x.toFixed(1)} ${coords[i].y.toFixed(1)}`;
    }
    path += " Z";
    return path;
  };

  // High performance game-loop style frame updates
  useEffect(() => {
    let animationFrameId: number;
    
    const k = 0.12; // Bouncy spring coefficient
    const c = 0.07; // Spring damping resistance
    const pullSpeed = 0.25; // Vertex deformation latency
    
    const updatePhysics = () => {
      const state = physicsRef.current;
      const isPressingNow = state.isPressing;
      const phi = state.touchAngle;
      
      const hasActiveASMR = isASMR && asmrClicksRemaining > 0;
      // Normal squish deforms deeply (-42px), ASMR mode uses a subtle tactile bump (-10px)
      const maxDent = hasActiveASMR ? -10 : -42;
      
      // 1. Calculate Target Vertex Displacements (to preserve volume organically)
      const target = Array(N).fill(0);
      if (isPressingNow) {
        for (let i = 0; i < N; i++) {
          const theta_i = (i * 2 * Math.PI) / N;
          
          let dtheta = theta_i - phi;
          while (dtheta > Math.PI) dtheta -= 2 * Math.PI;
          while (dtheta < -Math.PI) dtheta += 2 * Math.PI;
          
          // A: Localized indentation dent at the contact point (Gaussian curve)
          const dentVal = maxDent * Math.exp(-Math.pow(dtheta / 0.65, 2));
          
          // B: Opposite side bulge (pushes outwards to preserve total 2D area)
          let dthetaOpp = dtheta - Math.PI;
          while (dthetaOpp > Math.PI) dthetaOpp -= 2 * Math.PI;
          while (dthetaOpp < -Math.PI) dthetaOpp += 2 * Math.PI;
          const bulgeVal = (Math.abs(maxDent) * 0.48) * Math.exp(-Math.pow(dthetaOpp / 0.85, 2));
          
          // C: Lateral side bulges (perpendicular expansion)
          let dthetaSide1 = dtheta - Math.PI / 2;
          while (dthetaSide1 > Math.PI) dthetaSide1 -= 2 * Math.PI;
          while (dthetaSide1 < -Math.PI) dthetaSide1 += 2 * Math.PI;
          const side1Val = (Math.abs(maxDent) * 0.14) * Math.exp(-Math.pow(dthetaSide1 / 0.5, 2));
          
          let dthetaSide2 = dtheta + Math.PI / 2;
          while (dthetaSide2 > Math.PI) dthetaSide2 -= 2 * Math.PI;
          while (dthetaSide2 < -Math.PI) dthetaSide2 += 2 * Math.PI;
          const side2Val = (Math.abs(maxDent) * 0.14) * Math.exp(-Math.pow(dthetaSide2 / 0.5, 2));
          
          target[i] = dentVal + bulgeVal + side1Val + side2Val;
        }
      }
      
      // 2. Vertex Integration under Spring Mechanics
      const newOffsets = [...state.offsets];
      for (let i = 0; i < N; i++) {
        // Restoring spring tension force
        const springForce = -k * state.offsets[i];
        // Friction / damping resistance
        const dampingForce = -c * state.velocities[i];
        let totalForce = springForce + dampingForce;
        
        if (isPressingNow) {
          // Attract towards customized deformed target shape
          const pullForce = pullSpeed * (target[i] - state.offsets[i]);
          totalForce += pullForce;
        }
        
        state.velocities[i] += totalForce;
        state.velocities[i] *= 0.91; // Cap speeds and damp down slowly
        newOffsets[i] = state.offsets[i] + state.velocities[i];
      }
      
      state.offsets = newOffsets;
      
      // 3. Render vertex path
      const pathStr = buildPathString(newOffsets);
      setBodyPath(pathStr);
      
      // 4. Calculate Face & Feature Parallax (Center of mass shift)
      let sumShiftX = 0;
      let sumShiftY = 0;
      for (let i = 0; i < N; i++) {
        const angle = (i * 2 * Math.PI) / N;
        sumShiftX += newOffsets[i] * Math.cos(angle);
        sumShiftY += newOffsets[i] * Math.sin(angle);
      }
      
      setFaceShift({
        x: (sumShiftX / N) * 0.44,
        y: (sumShiftY / N) * 0.44
      });
      
      animationFrameId = requestAnimationFrame(updatePhysics);
    };
    
    updatePhysics();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isASMR, asmrClicksRemaining]);

  // -------------------------------------------------------------
  // POINTER GESTURE HANDLERS
  // -------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Trigger standard squishy haptic vibration on touch
    triggerHaptic(HAPTIC_PATTERNS.SQUISH);

    setIsPressing(true);
    e.currentTarget.setPointerCapture(e.pointerId);

    const state = physicsRef.current;
    state.isPressing = true;
    state.pointerStart = { x: e.clientX, y: e.clientY };
    state.isDragging = false;

    // Relative mouse contact coordinates to local character bounding box
    const rect = e.currentTarget.getBoundingClientRect();
    const touchX = e.clientX - (rect.left + rect.width / 2);
    const touchY = e.clientY - (rect.top + rect.height / 2);

    state.touchAngle = Math.atan2(touchY, touchX);

    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Handle localized ASMR interaction (shattering wax glaze)
    if (isASMR && asmrType === "polish" && asmrClicksRemaining > 0) {
      const intact = WAX_PIECES.filter(p => !shatteredWaxIds.includes(p.id));
      if (intact.length > 0) {
        let closestPiece = intact[0];
        let minDist = Infinity;
        intact.forEach(p => {
          const center = getPieceCenter(p);
          const dx = clickX - center.x;
          const dy = clickY - center.y;
          const dist = dx * dx + dy * dy;
          if (dist < minDist) {
            minDist = dist;
            closestPiece = p;
          }
        });
        setShatteredWaxIds(prev => [...prev, closestPiece.id]);
        triggerHaptic(25); // Crisp shatter pulse
      }
    }

    // Handle localized ASMR interaction (popping bubble caps)
    if (isASMR && asmrType === "spa" && asmrClicksRemaining > 0) {
      const intact = SPA_BUBBLES.filter(b => !poppedBubbleIds.includes(b.id));
      if (intact.length > 0) {
        let closestBubble = intact[0];
        let minDist = Infinity;
        intact.forEach(b => {
          const center = getBubbleCenter(b);
          const dx = clickX - center.x;
          const dy = clickY - center.y;
          const dist = dx * dx + dy * dy;
          if (dist < minDist) {
            minDist = dist;
            closestBubble = b;
          }
        });
        setPoppedBubbleIds(prev => [...prev, closestBubble.id]);
        triggerHaptic(12); // Cute tiny pop tick
      }
    }

    if (onSquish) onSquish();
    spawnEffect();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = physicsRef.current;
    if (!state.isPressing) return;
    
    // Filter tiny finger shivers (minimal 8px move to classify as drag motion)
    if (!state.isDragging) {
      const distanceMoved = Math.hypot(e.clientX - state.pointerStart.x, e.clientY - state.pointerStart.y);
      if (distanceMoved < 8) {
        return;
      }
      state.isDragging = true;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const touchX = e.clientX - (rect.left + rect.width / 2);
    const touchY = e.clientY - (rect.top + rect.height / 2);
    
    // Real-time track touch angle vector
    state.touchAngle = Math.atan2(touchY, touchX);

    // Apply standard coordinate offsets for fluid body drag movement
    const limit = isASMR && asmrClicksRemaining > 0 ? 12 : 90;
    const distance = Math.hypot(touchX, touchY);
    let targetX = touchX;
    let targetY = touchY;

    if (distance > limit) {
      targetX = (touchX / distance) * limit;
      targetY = (touchY / distance) * limit;
    }

    const multiplier = isASMR && asmrClicksRemaining > 0 ? 0.05 : 0.45;
    dragX.set(targetX * multiplier);
    dragY.set(targetY * multiplier);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPressing(false);
    const state = physicsRef.current;
    state.isPressing = false;
    e.currentTarget.releasePointerCapture(e.pointerId);

    // Dynamic snap back springs
    dragX.set(0);
    dragY.set(0);
  };

  const spawnEffect = () => {
    const count = isASMR ? 8 : 4;
    const freshParticles = Array.from({ length: count }).map((_, i) => {
      let type = "star";
      if (isASMR) {
        type = asmrType === "polish" ? "shard" : "bubble";
      } else {
        if (emotion === "happy") type = Math.random() > 0.4 ? "heart" : "star";
        if (emotion === "sad") type = "tear";
        if (emotion === "angry") type = Math.random() > 0.5 ? "spark" : "fire";
        if (emotion === "anxious") type = "sweat";
      }

      return {
        id: Date.now() + i + Math.random(),
        x: (Math.random() - 0.5) * 160,
        y: -30 + (Math.random() - 0.5) * 80,
        scale: 0.6 + Math.random() * 0.6,
        type,
      };
    });

    setFloatingParticles((prev) => [...prev, ...freshParticles].slice(-25));
  };

  useEffect(() => {
    // Clear dead particles over time
    const timer = setInterval(() => {
      setFloatingParticles((prev) => prev.slice(1));
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  // Soft glow colors for different emotional lamp statuses
  const getThemeColors = () => {
    switch (emotion) {
      case "sad":
        return {
          bgGrad: "radial-gradient(circle at 35% 25%, #E9F4FF 0%, #B8DCFE 45%, #88BFFE 100%)",
          innerShadow: "0px -15px 35px rgba(26, 115, 232, 0.35) inset, 0px 15px 25px rgba(255, 255, 255, 0.5) inset",
          boxShadow: "0 25px 60px rgba(54, 137, 243, 0.3), 0 0 40px rgba(54, 137, 243, 0.15) inset",
          cheekColor: "rgba(255, 144, 168, 0.55)",
          ambientGlow: "rgba(94, 172, 252, 0.25)"
        };
      case "angry":
        return {
          bgGrad: "radial-gradient(circle at 35% 25%, #FFE9EE 0%, #FFA8B9 45%, #FA758F 100%)",
          innerShadow: "0px -15px 35px rgba(198, 26, 60, 0.35) inset, 0px 15px 25px rgba(255, 255, 255, 0.5) inset",
          boxShadow: "0 25px 60px rgba(250, 117, 143, 0.35), 0 0 40px rgba(250, 117, 143, 0.15) inset",
          cheekColor: "rgba(255, 60, 100, 0.65)",
          ambientGlow: "rgba(255, 117, 143, 0.25)"
        };
      case "anxious":
        return {
          bgGrad: "radial-gradient(circle at 35% 25%, #F4EEFF 0%, #D8BFFF 45%, #B794FC 100%)",
          innerShadow: "0px -15px 35px rgba(111, 46, 217, 0.3) inset, 0px 15px 25px rgba(255, 255, 255, 0.5) inset",
          boxShadow: "0 25px 60px rgba(183, 148, 252, 0.3), 0 0 40px rgba(183, 148, 252, 0.15) inset",
          cheekColor: "rgba(255, 150, 180, 0.5)",
          ambientGlow: "rgba(183, 148, 252, 0.2)"
        };
      case "happy":
        return {
          bgGrad: "radial-gradient(circle at 35% 25%, #FFFFFA 0%, #FFE985 45%, #FCD24E 100%)",
          innerShadow: "0px -15px 35px rgba(230, 160, 0, 0.35) inset, 0px 15px 25px rgba(255, 255, 255, 0.6) inset",
          boxShadow: "0 25px 60px rgba(247, 203, 56, 0.35), 0 0 45px rgba(247, 203, 56, 0.2) inset",
          cheekColor: "rgba(255, 95, 120, 0.7)",
          ambientGlow: "rgba(247, 203, 56, 0.3)"
        };
      case "default":
      default:
        // Soft buttery white layout matching the original illustration exactly
        return {
          bgGrad: "radial-gradient(circle at 35% 25%, #FFFFFF 0%, #FDFBF7 45%, #EBE1CE 100%)",
          innerShadow: "0px -15px 35px rgba(139, 120, 89, 0.18) inset, 0px 15px 25px rgba(255, 255, 255, 0.7) inset",
          boxShadow: "0 25px 65px rgba(212, 199, 172, 0.3), 0 0 35px rgba(212, 199, 172, 0.15) inset",
          cheekColor: "rgba(255, 150, 168, 0.65)",
          ambientGlow: "rgba(235, 225, 206, 0.15)"
        };
    }
  };

  const theme = getThemeColors();

  // Draw face details matching the uploaded illustration and specs
  const renderFace = () => {
    switch (emotion) {
      case "sad":
        return (
          <div className="relative w-full h-full select-none pointer-events-none">
            {/* Blushing cheeks */}
            <div
              className="absolute rounded-full filter blur-[6px] transition-all duration-300"
              style={{
                width: "48px",
                height: "22px",
                backgroundColor: theme.cheekColor,
                top: "54%",
                left: "14%",
                opacity: 0.8
              }}
            />
            <div
              className="absolute rounded-full filter blur-[6px] transition-all duration-300"
              style={{
                width: "48px",
                height: "22px",
                backgroundColor: theme.cheekColor,
                top: "54%",
                right: "14%",
                opacity: 0.8
              }}
            />

            {/* Drooping Eyes with crying teardrops */}
            <svg className="absolute top-[39%] left-[25%] w-[58%] h-[35%]" viewBox="0 0 160 80">
              <ellipse cx="28" cy="30" rx="7.5" ry="9" fill="#1E2024" />
              <path d="M 28 39 Q 28 65 24 72 T 26 78 Q 30 78 30 72 Z" fill="#69A2FA" opacity="0.9" />
              <ellipse cx="132" cy="30" rx="7.5" ry="9" fill="#1E2024" />
              <path d="M 132 39 Q 132 65 136 72 T 134 78 Q 130 78 130 72 Z" fill="#69A2FA" opacity="0.9" />
              <path d="M 72 45 Q 80 39 88 45" stroke="#1E2024" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        );

      case "angry":
        return (
          <div className="relative w-full h-full select-none pointer-events-none">
            {/* Deep blushing cheeks */}
            <div
              className="absolute rounded-full filter blur-[7px] transition-all duration-300"
              style={{
                width: "52px",
                height: "24px",
                backgroundColor: theme.cheekColor,
                top: "53%",
                left: "12%",
                opacity: 0.95
              }}
            />
            <div
              className="absolute rounded-full filter blur-[7px] transition-all duration-300"
              style={{
                width: "52px",
                height: "24px",
                backgroundColor: theme.cheekColor,
                top: "53%",
                right: "12%",
                opacity: 0.95
              }}
            />

            {/* Angry, furrowed eyebrows, intense look */}
            <svg className="absolute top-[35%] left-[25%] w-[58%] h-[35%]" viewBox="0 0 160 80">
              <path d="M 15 15 L 36 24" stroke="#1E2024" strokeWidth="4.2" strokeLinecap="round" />
              <path d="M 145 15 L 124 24" stroke="#1E2024" strokeWidth="4.2" strokeLinecap="round" />
              <ellipse cx="26" cy="32" rx="8" ry="8" fill="#1E2024" />
              <ellipse cx="134" cy="32" rx="8" ry="8" fill="#1E2024" />
              <path d="M 72 44 Q 80 47 88 44" stroke="#1E2024" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M 70 41 Q 80 44 90 41" stroke="#1E2024" strokeWidth="3" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        );

      case "anxious":
        return (
          <div className="relative w-full h-full select-none pointer-events-none">
            {/* Worried blushing */}
            <div
              className="absolute rounded-full filter blur-[5px] transition-all duration-300 animate-pulse"
              style={{
                width: "44px",
                height: "20px",
                backgroundColor: theme.cheekColor,
                top: "55%",
                left: "15%",
                opacity: 0.7
              }}
            />
            <div
              className="absolute rounded-full filter blur-[5px] transition-all duration-300 animate-pulse"
              style={{
                width: "44px",
                height: "20px",
                backgroundColor: theme.cheekColor,
                top: "55%",
                right: "15%",
                opacity: 0.7
              }}
            />

            {/* Anxious worried eyes and wavy mouth */}
            <svg className="absolute top-[37%] left-[24%] w-[60%] h-[35%]" viewBox="0 0 160 80">
              <path d="M 18 20 Q 28 12 38 18" stroke="#1E2024" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M 142 20 Q 132 12 122 18" stroke="#1E2024" strokeWidth="3" strokeLinecap="round" fill="none" />
              <ellipse cx="28" cy="32" rx="7" ry="7" fill="#1E2024" />
              <ellipse cx="132" cy="32" rx="7" ry="7" fill="#1E2024" />
              <path d="M 70 42 Q 74 38 78 42 T 86 42 T 94 42" stroke="#1E2024" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        );

      case "happy":
        return (
          <div className="relative w-full h-full select-none pointer-events-none">
            {/* Golden bright cheeks blushes */}
            <div
              className="absolute rounded-full filter blur-[8px] transition-all duration-300"
              style={{
                width: "56px",
                height: "26px",
                backgroundColor: theme.cheekColor,
                top: "51%",
                left: "12%",
                opacity: 0.9
              }}
            />
            <div
              className="absolute rounded-full filter blur-[8px] transition-all duration-300"
              style={{
                width: "56px",
                height: "26px",
                backgroundColor: theme.cheekColor,
                top: "51%",
                right: "12%",
                opacity: 0.9
              }}
            />

            {/* Radiant happy smiling eyes and mouth */}
            <svg className="absolute top-[34%] left-[24%] w-[60%] h-[40%]" viewBox="0 0 160 80">
              <path d="M 16 32 C 16 20, 42 20, 42 32" stroke="#1E2024" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <path d="M 118 32 C 118 20, 144 20, 144 32" stroke="#1E2024" strokeWidth="4.2" strokeLinecap="round" fill="none" />
              <path d="M 28 8 L 31 16 L 39 19 L 31 22 L 28 30 L 25 22 L 17 19 L 25 16 Z" fill="#FFEAA5" opacity="0.85" className="animate-pulse" />
              <path d="M 132 8 L 135 16 L 143 19 L 135 22 L 132 30 L 129 22 L 121 19 L 129 16 Z" fill="#FFEAA5" opacity="0.85" className="animate-pulse" />
              <path d="M 70 38 Q 80 42 90 38 Q 80 62 70 38 Z" fill="#9C172A" stroke="#1E2024" strokeWidth="2.5" />
              <path d="M 74 44 Q 80 46 86 44 Q 80 50 74 44 Z" fill="#FF8BA7" />
            </svg>
          </div>
        );

      case "default":
      default:
        return (
          <div className="relative w-full h-full select-none pointer-events-none">
            {/* Blushing cheeks matching video perfectly */}
            <div
              className="absolute rounded-full filter blur-[5.5px] transition-all duration-300"
              style={{
                width: "48px",
                height: "22px",
                backgroundColor: theme.cheekColor,
                top: "55%",
                left: "14%",
                opacity: 0.85
              }}
            />
            <div
              className="absolute rounded-full filter blur-[5.5px] transition-all duration-300"
              style={{
                width: "48px",
                height: "22px",
                backgroundColor: theme.cheekColor,
                top: "55%",
                right: "14%",
                opacity: 0.85
              }}
            />

            {/* Exactly the face on the video/photo (Eyes: round dots, Mouth: ㅗ but rotated - small horizontal & vertical block) */}
            <svg className="absolute top-[39%] left-[25%] w-[58%] h-[35%]" viewBox="0 0 160 80">
              <ellipse cx="28" cy="30" rx="9" ry="9" fill="#1E2024" />
              <ellipse cx="132" cy="30" rx="9" ry="9" fill="#1E2024" />
              <path d="M 72 37 L 88 37 M 84 37 L 84 43" stroke="#1E2024" strokeWidth="4.2" strokeLinecap="round" />
            </svg>
          </div>
        );
    }
  };

  return (
    <div className="relative h-[280px] w-[280px] flex items-center justify-center select-none cursor-pointer">
      {/* Dynamic Ambient Shadow Glow */}
      <div
        className="absolute rounded-full filter blur-xl transition-all duration-400 opacity-60 pointer-events-none"
        style={{
          width: "220px",
          height: "170px",
          backgroundColor: theme.ambientGlow,
          bottom: "10px",
          transform: `scale(${isPressing ? 1.25 : 1})`,
        }}
      />

      {/* Floating Particles Spark effects */}
      {floatingParticles.map((pt) => (
        <motion.div
          key={pt.id}
          className="absolute pointer-events-none font-sans z-50 text-xl"
          initial={{ x: pt.x, y: pt.y, opacity: 1, scale: pt.scale }}
          animate={{
            y: pt.y - 120,
            x: pt.x + (Math.random() - 0.5) * 85,
            opacity: 0,
            scale: pt.scale * 0.3,
          }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          {pt.type === "heart" && "❤️"}
          {pt.type === "star" && "🌟"}
          {pt.type === "tear" && "💧"}
          {pt.type === "spark" && "💢"}
          {pt.type === "fire" && "🔥"}
          {pt.type === "sweat" && "💦"}
          {pt.type === "shard" && (
            <div 
              className="w-3 h-3 rounded shadow-[0_1.5px_3px_rgba(0,0,0,0.06)] select-none"
              style={{
                backgroundColor: "#FFFFFF",
                border: "0.5px solid rgba(220, 220, 220, 0.7)",
                transform: `rotate(${Math.random() * 360}deg) skew(${Math.random() * 15}deg)`
              }}
            />
          )}
          {pt.type === "bubble" && (
            <div className="relative flex items-center justify-center">
              <span className="text-xl select-none">🫧</span>
              <div className="absolute w-6 h-6 rounded-full border border-blue-300/40 animate-ping" />
            </div>
          )}
        </motion.div>
      ))}

      <div className="relative w-full h-full flex items-center justify-center animate-fade-in">
        {/* Main Gummy Blob Container with Anchored Base Origin */}
        <motion.div
          style={{
            x: springX,
            y: springY,
            touchAction: "none",
            transformOrigin: "center bottom",
            transformPerspective: 800,
          }}
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative h-[230px] w-[240px] overflow-visible flex items-center justify-center bg-transparent z-10"
        >
          {/* Master Clipped Wrapper: Everything inside is dynamically clipped to the exact deformed body outline */}
          <div
            className="absolute inset-0 overflow-hidden select-none pointer-events-none"
            style={{
              clipPath: `path('${bodyPath}')`,
            }}
          >
            {/* Main Gummy Body Gradient Silhouette */}
            <div
              className="absolute inset-[0.5px] rounded-[52%_52%_47%_47%_/_58%_58%_44%_44%] pointer-events-none transition-all duration-400"
              style={{
                background: theme.bgGrad,
                boxShadow: `${theme.innerShadow}, ${theme.boxShadow}`,
              }}
            />

            {/* Top-Left Highlight Gloss Glow (dynamic 3D shift) */}
            <div 
              className="absolute top-[8%] left-[12%] w-[35px] h-[15px] bg-[#FFFFFF] rounded-full opacity-60 filter blur-[1.5px] rotate-[-18deg] z-20" 
              style={{
                transform: `translate(${faceShift.x * 0.35}px, ${faceShift.y * 0.35}px)`
              }}
            />

            {/* Elastic 3-Dimensional Shifting Face Features */}
            <div 
              className="absolute w-[180px] h-[120px] top-[24%] left-[30px] z-20"
              style={{
                transform: `translate(${faceShift.x}px, ${faceShift.y}px)`
              }}
            >
              {renderFace()}
            </div>

            {/* Satisfying Wax Fracture overlay (White, opaque, looks completely seamless initially) */}
            {isASMR && asmrType === "polish" && (
              <div className="absolute inset-0 pointer-events-none z-10 bg-transparent">
                <AnimatePresence>
                  {WAX_PIECES.filter(p => !shatteredWaxIds.includes(p.id)).map((piece, idx) => (
                    <motion.div
                      key={piece.id}
                      initial={{ opacity: 1, scale: 1.05 }}
                      exit={{
                        opacity: 0,
                        scale: 0.72,
                        y: 220,
                        x: idx % 2 === 0 ? -60 : 60,
                        rotate: idx % 2 === 0 ? 120 : -120,
                        filter: "blur(2.5px)"
                      }}
                      transition={{ duration: 0.45, ease: "easeIn" }}
                      style={{
                        position: "absolute",
                        top: piece.top,
                        left: piece.left,
                        width: piece.width,
                        height: piece.height,
                        background: "linear-gradient(135deg, #FFFFFF 0%, #FAFAFA 55%, #ECECEC 100%)",
                        boxShadow: "inset 2px 2px 5px rgba(255,255,255,1), inset -2px -2px 5px rgba(0,0,0,0.02)",
                        border: "none",
                        clipPath: piece.clipPath,
                      }}
                      className="flex items-center justify-center overflow-hidden"
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Bubble Wrap overlay for spa bath care */}
            {isASMR && asmrType === "spa" && (
              <div className="absolute inset-0 pointer-events-none z-10">
                <AnimatePresence>
                  {SPA_BUBBLES.filter(b => !poppedBubbleIds.includes(b.id)).map((bubble) => (
                    <motion.div
                      key={bubble.id}
                      initial={{ opacity: 1, scale: 1 }}
                      exit={{
                        scale: 1.8,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      style={{
                        position: "absolute",
                        top: bubble.top,
                        left: bubble.left,
                        width: `${bubble.size}px`,
                        height: `${bubble.size}px`,
                        background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.78) 0%, rgba(186,230,253,0.55) 60%, rgba(56,189,248,0.18) 100%)",
                        border: "1px solid rgba(255, 255, 255, 0.82)",
                        borderRadius: "50%",
                        boxShadow: "0 2px 4px rgba(14,165,233,0.12), inset 0 1px 3px rgba(255,255,255,0.7)",
                      }}
                      className="flex items-center justify-center"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-white/50 absolute top-[20%] left-[20%]" />
                      <span className="text-[8px] select-none">🫧</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Floating ASMR status indicators (rendered OUTSIDE the clipped body so they float gorgeously) */}
          {isASMR && asmrType === "polish" && (
            <div className="absolute top-[-24px] inset-x-0 flex justify-center z-40 pointer-events-none">
              <div className="bg-slate-800/90 text-white text-[10px] font-sans font-bold tracking-wider px-3 py-1 rounded-full shadow-lg select-none animate-pulse">
                🕯️ 남은 흰색 왁스 코팅: {asmrClicksRemaining}개
              </div>
            </div>
          )}

          {isASMR && asmrType === "spa" && (
            <div className="absolute top-[-24px] inset-x-0 flex justify-center z-40 pointer-events-none">
              <span className="text-[10px] tracking-wide font-sans font-bold text-white bg-blue-600/95 px-3 py-1 rounded-full select-none shadow-lg animate-pulse">
                🫧 남은 온천 버블 에어캡: {asmrClicksRemaining}개
              </span>
            </div>
          )}

          {/* Render Equipped Accessories (UNCLIPPED, on top of body with natural parallax lag) */}
          {accessories
            .filter((acc) => acc.equipped)
            .map((acc) => {
              const isBehind = acc.id === "angel_wings";
              // Different multiplier coefficients create a convincing 3D projection shift
              const shiftMult = 
                acc.category === "face" ? 1.0 :
                acc.category === "hat" ? 0.78 :
                acc.category === "body" ? 0.45 :
                0.2; // stickers & backgrounds
              
              return (
                <div
                  key={acc.id}
                  className={`absolute select-none pointer-events-none flex items-center justify-center transition-all duration-300 ${isBehind ? "z-0" : "z-40"}`}
                  style={{
                    top: acc.styleOffset.top || "0%",
                    left: acc.styleOffset.left || "0%",
                    width: acc.styleOffset.width || "auto",
                    height: acc.styleOffset.height || "auto",
                    transform: `translate(${faceShift.x * shiftMult}px, ${faceShift.y * shiftMult}px) ${
                      acc.styleOffset.rotate ? `rotate(${acc.styleOffset.rotate})` : ""
                    }`,
                  }}
                  dangerouslySetInnerHTML={{ __html: acc.image }}
                />
              );
            })}

          {/* Direct Matching Vector Outline Indicator Ring */}
          {isPressing && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible">
              <path
                d={bodyPath}
                fill="none"
                stroke="rgba(255, 255, 255, 0.45)"
                strokeWidth="4"
                style={{
                  transform: 'scale(1.03)',
                  transformOrigin: '120px 115px',
                  filter: 'blur(1px)'
                }}
                className="animate-ping"
              />
            </svg>
          )}

          {/* ASMR scrubbing text overlay */}
          {isASMR && (
            <div className="absolute inset-x-0 bottom-[10%] flex flex-col items-center justify-center space-y-1 z-30 pointer-events-none">
              {asmrType === "polish" && (
                <div className="px-3 py-1 bg-amber-500/95 text-white text-[10px] font-bold rounded-full border border-amber-300 shadow-md animate-bounce">
                  🧴 실리콘 왁스로 반짝 반짝 닦는 중... ASMR
                </div>
              )}
              {asmrType === "spa" && (
                <div className="px-3 py-1 bg-blue-600/95 text-white text-[10px] font-bold rounded-full border border-blue-300 shadow-md animate-bounce">
                  🧼 슈가 버블 진흙팩 온천 마사지 중... ASMR
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
