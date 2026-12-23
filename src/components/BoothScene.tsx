import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Home, Volume2, VolumeX, Flame, Clock, ArrowRight } from 'lucide-react';
import {
  COMBO_THRESHOLD,
  GameSummary,
  NIGHT_MARKET_BG,
  STAGE_CONFIGS,
  StageConfig,
  StageResult,
  getPrizeForScore,
} from '../types/game';
import {
  playBanditHit,
  playBossPenalty,
  playCanHit,
  playCorkShot,
  playDuckHit,
  playMiss,
  playStageClear,
  playTick,
  unlockAudio,
} from '../utils/sound';
import {
  BanditTargetSVG,
  BossTargetSVG,
  CanTargetSVG,
  CorkCrosshairSVG,
  DuckTargetSVG,
  HangingLantern,
} from './Targets';

interface BoothSceneProps {
  nickname: string;
  muted: boolean;
  onToggleMute: () => void;
  onFinishGame: (summary: GameSummary) => void;
  onExitToLobby: () => void;
}

interface CanItem {
  id: string;
  shelf: 0 | 1;
  slotIndex: number; // 0..4
  xPct: number;
  variant: number;
  fallen: boolean;
}

interface DuckItem {
  id: string;
  lane: 0 | 1;
  xPct: number; // 12..88
  direction: 1 | -1;
  speedPctPerSec: number;
  fallen: boolean;
  respawnAt: number | null;
}

interface PopSlot {
  slotId: number;
  row: 0 | 1;
  xPct: number;
  occupant: 'none' | 'bandit' | 'boss';
  state: 'hidden' | 'up' | 'hit';
  hideAt: number;
  nextSpawnAt: number;
}

interface FloatingEffect {
  id: number;
  xPct: number;
  yPct: number;
  text: string;
  subText?: string;
  tone: 'gold' | 'red' | 'miss' | 'combo';
}

interface CorkBulletFx {
  id: number;
  endX: number;
  endY: number;
}

interface BurstFx {
  id: number;
  xPct: number;
  yPct: number;
  kind: 'hit' | 'miss' | 'penalty';
}

function createInitialCans(): CanItem[] {
  const xs = [18, 34, 50, 66, 82];
  const cans: CanItem[] = [];
  for (let shelf = 0; shelf < 2; shelf++) {
    for (let i = 0; i < 5; i++) {
      cans.push({
        id: `can-${shelf}-${i}-${Date.now()}`,
        shelf: shelf as 0 | 1,
        slotIndex: i,
        xPct: xs[i],
        variant: (shelf * 2 + i) % 3,
        fallen: false,
      });
    }
  }
  return cans;
}

function createInitialDucks(): DuckItem[] {
  return [
    { id: 'd0-0', lane: 0, xPct: 16, direction: 1, speedPctPerSec: 21, fallen: false, respawnAt: null },
    { id: 'd0-1', lane: 0, xPct: 50, direction: 1, speedPctPerSec: 21, fallen: false, respawnAt: null },
    { id: 'd0-2', lane: 0, xPct: 84, direction: 1, speedPctPerSec: 21, fallen: false, respawnAt: null },
    { id: 'd1-0', lane: 1, xPct: 24, direction: -1, speedPctPerSec: 17, fallen: false, respawnAt: null },
    { id: 'd1-1', lane: 1, xPct: 58, direction: -1, speedPctPerSec: 17, fallen: false, respawnAt: null },
    { id: 'd1-2', lane: 1, xPct: 90, direction: -1, speedPctPerSec: 17, fallen: false, respawnAt: null },
  ];
}

function createInitialPopSlots(now: number): PopSlot[] {
  const xs = [24, 50, 76];
  const slots: PopSlot[] = [];
  let id = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      slots.push({
        slotId: id++,
        row: row as 0 | 1,
        xPct: xs[col],
        occupant: 'none',
        state: 'hidden',
        hideAt: 0,
        nextSpawnAt: now + 300 + id * 220,
      });
    }
  }
  return slots;
}

export function BoothScene({
  nickname,
  muted,
  onToggleMute,
  onFinishGame,
  onExitToLobby,
}: BoothSceneProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const fxIdRef = useRef(1);

  // Stage progression state
  const [stageIndex, setStageIndex] = useState<0 | 1 | 2>(0);
  const [phase, setPhase] = useState<'STAGE_INTRO' | 'PLAYING' | 'STAGE_CLEAR'>('STAGE_INTRO');
  const stageConfig: StageConfig = STAGE_CONFIGS[stageIndex];

  // Live HUD state
  const [timeLeft, setTimeLeft] = useState<number>(STAGE_CONFIGS[0].durationSec);
  const [ammo, setAmmo] = useState<number>(STAGE_CONFIGS[0].maxAmmo);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [stageHits, setStageHits] = useState<number>(0);
  const [stageShots, setStageShots] = useState<number>(0);
  const [stageScore, setStageScore] = useState<number>(0);
  const [stageBossHits, setStageBossHits] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);

  // Targets state
  const [cans, setCans] = useState<CanItem[]>(() => createInitialCans());
  const [ducks, setDucks] = useState<DuckItem[]>(() => createInitialDucks());
  const [popSlots, setPopSlots] = useState<PopSlot[]>(() => createInitialPopSlots(performance.now()));

  // Visual FX
  const [floats, setFloats] = useState<FloatingEffect[]>([]);
  const [corks, setCorks] = useState<CorkBulletFx[]>([]);
  const [bursts, setBursts] = useState<BurstFx[]>([]);

  // Desktop mouse crosshair tracking
  const [showCrosshair, setShowCrosshair] = useState(false);
  const [crosshairPos, setCrosshairPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Authoritative refs to avoid stale closures on rapid tapping / timers
  const phaseRef = useRef(phase);
  const stageIndexRef = useRef(stageIndex);
  const ammoRef = useRef(ammo);
  const totalScoreRef = useRef(0);
  const streakRef = useRef(0);
  const maxStreakRef = useRef(0);
  const stageHitsRef = useRef(0);
  const stageShotsRef = useRef(0);
  const stageScoreRef = useRef(0);
  const stageBossHitsRef = useRef(0);
  const completedStagesRef = useRef<StageResult[]>([]);
  const stageEndingRef = useRef(false);
  const endTimeoutRef = useRef<number | null>(null);
  const reloadTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    stageIndexRef.current = stageIndex;
  }, [stageIndex]);

  const clearScheduledTimeouts = useCallback(() => {
    if (endTimeoutRef.current !== null) {
      window.clearTimeout(endTimeoutRef.current);
      endTimeoutRef.current = null;
    }
    if (reloadTimeoutRef.current !== null) {
      window.clearTimeout(reloadTimeoutRef.current);
      reloadTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearScheduledTimeouts();
  }, [clearScheduledTimeouts]);

  const addFloat = useCallback(
    (xPct: number, yPct: number, text: string, tone: FloatingEffect['tone'], subText?: string) => {
      const id = fxIdRef.current++;
      setFloats((prev) => [...prev.slice(-12), { id, xPct, yPct, text, tone, subText }]);
      window.setTimeout(() => {
        setFloats((prev) => prev.filter((item) => item.id !== id));
      }, 920);
    },
    []
  );

  const addBurst = useCallback((xPct: number, yPct: number, kind: BurstFx['kind']) => {
    const id = fxIdRef.current++;
    setBursts((prev) => [...prev.slice(-8), { id, xPct, yPct, kind }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 560);
  }, []);

  const launchCork = useCallback((endX: number, endY: number) => {
    const id = fxIdRef.current++;
    setCorks((prev) => [...prev.slice(-6), { id, endX, endY }]);
    window.setTimeout(() => {
      setCorks((prev) => prev.filter((item) => item.id !== id));
    }, 220);
  }, []);

  const concludeCurrentStage = useCallback(() => {
    if (stageEndingRef.current) return;
    stageEndingRef.current = true;
    clearScheduledTimeouts();

    const sIdx = stageIndexRef.current;
    const cfg = STAGE_CONFIGS[sIdx];
    const result: StageResult = {
      stage: cfg.stage,
      scoreEarned: stageScoreRef.current,
      hits: stageHitsRef.current,
      shots: stageShotsRef.current,
      bossHits: stageBossHitsRef.current,
    };
    completedStagesRef.current = [
      ...completedStagesRef.current.filter((r) => r.stage !== cfg.stage),
      result,
    ];

    playStageClear();

    if (sIdx === 2) {
      // All 3 stages finished -> summarize!
      const allResults = completedStagesRef.current;
      const totalHits = allResults.reduce((sum, r) => sum + r.hits, 0);
      const totalShots = allResults.reduce((sum, r) => sum + r.shots, 0);
      const accuracy = totalShots > 0 ? Math.round((totalHits / totalShots) * 100) : 0;
      const finalScore = Math.max(0, totalScoreRef.current);

      const summary: GameSummary = {
        totalScore: finalScore,
        totalHits,
        totalShots,
        accuracy,
        maxStreak: maxStreakRef.current,
        stageResults: allResults,
        earnedPrize: getPrizeForScore(finalScore),
        isNewRecord: false,
      };
      onFinishGame(summary);
    } else {
      setPhase('STAGE_CLEAR');
    }
  }, [clearScheduledTimeouts, onFinishGame]);

  const startStage = useCallback(
    (index: 0 | 1 | 2) => {
      clearScheduledTimeouts();
      stageEndingRef.current = false;
      const cfg = STAGE_CONFIGS[index];

      setStageIndex(index);
      stageIndexRef.current = index;
      setTimeLeft(cfg.durationSec);
      setAmmo(cfg.maxAmmo);
      ammoRef.current = cfg.maxAmmo;
      setStageHits(0);
      stageHitsRef.current = 0;
      setStageShots(0);
      stageShotsRef.current = 0;
      setStageScore(0);
      stageScoreRef.current = 0;
      setStageBossHits(0);
      stageBossHitsRef.current = 0;
      setFloats([]);
      setBursts([]);
      setCorks([]);

      if (index === 0) {
        setCans(createInitialCans());
      } else if (index === 1) {
        setDucks(createInitialDucks());
      } else {
        setPopSlots(createInitialPopSlots(performance.now()));
      }

      setPhase('PLAYING');
      phaseRef.current = 'PLAYING';
    },
    [clearScheduledTimeouts]
  );

  // Stage countdown timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        if (prev <= 6) {
          playTick();
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Trigger stage end cleanly outside state updater when time runs out
  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft === 0 && !stageEndingRef.current) {
      concludeCurrentStage();
    }
  }, [phase, timeLeft, concludeCurrentStage]);

  // Stage 2 duck movement & respawn loop
  useEffect(() => {
    if (phase !== 'PLAYING' || stageIndex !== 1) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      setDucks((prev) =>
        prev.map((duck) => {
          if (duck.fallen && duck.respawnAt !== null && now >= duck.respawnAt) {
            const newX = duck.direction === 1 ? 8 : 92;
            return {
              ...duck,
              xPct: newX,
              fallen: false,
              respawnAt: null,
            };
          }
          if (duck.fallen) {
            return duck;
          }
          let nextX = duck.xPct + duck.direction * duck.speedPctPerSec * dt;
          if (duck.direction === 1 && nextX > 94) {
            nextX = 6;
          } else if (duck.direction === -1 && nextX < 6) {
            nextX = 94;
          }
          return { ...duck, xPct: nextX };
        })
      );

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, stageIndex]);

  // Stage 3 pop-up bandit & boss loop
  useEffect(() => {
    if (phase !== 'PLAYING' || stageIndex !== 2) return;

    const interval = window.setInterval(() => {
      const now = performance.now();
      setPopSlots((prev) => {
        let activeBandits = prev.filter((s) => s.state === 'up' && s.occupant === 'bandit').length;
        return prev.map((slot) => {
          if (slot.state === 'up' && now >= slot.hideAt) {
            return {
              ...slot,
              state: 'hidden',
              occupant: 'none',
              nextSpawnAt: now + 520 + Math.random() * 900,
            };
          }
          if (slot.state === 'hit' && now >= slot.hideAt) {
            return {
              ...slot,
              state: 'hidden',
              occupant: 'none',
              nextSpawnAt: now + 450 + Math.random() * 750,
            };
          }
          if (slot.state === 'hidden' && now >= slot.nextSpawnAt) {
            // Ensure bandits appear generously (~72%), and force bandit if none active
            const spawnBandit = activeBandits === 0 ? true : Math.random() < 0.72;
            if (spawnBandit) activeBandits++;
            const stayMs = spawnBandit ? 1500 + Math.random() * 850 : 1350 + Math.random() * 750;
            return {
              ...slot,
              occupant: spawnBandit ? 'bandit' : 'boss',
              state: 'up',
              hideAt: now + stayMs,
            };
          }
          return slot;
        });
      });
    }, 90);

    return () => window.clearInterval(interval);
  }, [phase, stageIndex]);

  // Helper to get click position in percentage coordinates relative to arena
  const getArenaCoords = (clientX: number, clientY: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) {
      return { xPct: 50, yPct: 50 };
    }
    const xPct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    return { xPct, yPct };
  };

  // Consume 1 cork bullet and check if ammo reached 0
  const spendBullet = useCallback(
    (xPct: number, yPct: number): boolean => {
      if (phaseRef.current !== 'PLAYING' || stageEndingRef.current || ammoRef.current <= 0) {
        return false;
      }
      unlockAudio();
      playCorkShot();
      launchCork(xPct, yPct);

      ammoRef.current -= 1;
      setAmmo(ammoRef.current);

      stageShotsRef.current += 1;
      setStageShots(stageShotsRef.current);

      if (ammoRef.current === 0) {
        endTimeoutRef.current = window.setTimeout(() => {
          concludeCurrentStage();
        }, 680);
      }
      return true;
    },
    [concludeCurrentStage, launchCork]
  );

  // Register a successful valid target hit
  const registerHit = useCallback(
    (basePts: number, xPct: number, yPct: number, kind: 'can' | 'duck' | 'bandit') => {
      streakRef.current += 1;
      setStreak(streakRef.current);
      if (streakRef.current > maxStreakRef.current) {
        maxStreakRef.current = streakRef.current;
      }

      const isDoubled = streakRef.current >= COMBO_THRESHOLD;
      const earned = isDoubled ? basePts * 2 : basePts;

      totalScoreRef.current = Math.max(0, totalScoreRef.current + earned);
      setTotalScore(totalScoreRef.current);

      stageScoreRef.current += earned;
      setStageScore(stageScoreRef.current);

      stageHitsRef.current += 1;
      setStageHits(stageHitsRef.current);

      if (kind === 'can') playCanHit(isDoubled);
      else if (kind === 'duck') playDuckHit(isDoubled);
      else playBanditHit(isDoubled);

      addBurst(xPct, yPct, 'hit');
      addFloat(
        xPct,
        yPct - 4,
        `+${earned}`,
        isDoubled ? 'combo' : 'gold',
        isDoubled ? `連中 ${streakRef.current} ×2倍！` : undefined
      );
    },
    [addBurst, addFloat]
  );

  // Register shooting empty background / miss
  const handleArenaMiss = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (phaseRef.current !== 'PLAYING') return;
    const { xPct, yPct } = getArenaCoords(e.clientX, e.clientY);
    if (!spendBullet(xPct, yPct)) return;

    streakRef.current = 0;
    setStreak(0);
    playMiss();
    addBurst(xPct, yPct, 'miss');
    addFloat(xPct, yPct - 2, '射偏', 'miss');
  };

  // Hit handlers for each target type
  const handleHitCan = (e: React.PointerEvent<HTMLButtonElement>, canId: string) => {
    e.stopPropagation();
    if (phaseRef.current !== 'PLAYING') return;
    const targetCan = cans.find((c) => c.id === canId);
    if (!targetCan || targetCan.fallen) {
      handleArenaMiss(e as unknown as React.PointerEvent<HTMLDivElement>);
      return;
    }
    const { xPct, yPct } = getArenaCoords(e.clientX, e.clientY);
    if (!spendBullet(xPct, yPct)) return;

    const remainingStanding = cans.filter((c) => !c.fallen && c.id !== canId).length;
    setCans((prev) => prev.map((c) => (c.id === canId ? { ...c, fallen: true } : c)));

    if (remainingStanding === 0 && ammoRef.current > 0) {
      reloadTimeoutRef.current = window.setTimeout(() => {
        if (phaseRef.current === 'PLAYING' && stageIndexRef.current === 0) {
          setCans(createInitialCans());
        }
      }, 620);
    }

    registerHit(10, xPct, yPct, 'can');
  };

  const handleHitDuck = (e: React.PointerEvent<HTMLButtonElement>, duckId: string) => {
    e.stopPropagation();
    if (phaseRef.current !== 'PLAYING') return;
    const targetDuck = ducks.find((d) => d.id === duckId);
    if (!targetDuck || targetDuck.fallen) {
      handleArenaMiss(e as unknown as React.PointerEvent<HTMLDivElement>);
      return;
    }
    const { xPct, yPct } = getArenaCoords(e.clientX, e.clientY);
    if (!spendBullet(xPct, yPct)) return;

    const respawnAt = performance.now() + 950;
    setDucks((prev) =>
      prev.map((d) => (d.id === duckId ? { ...d, fallen: true, respawnAt } : d))
    );

    registerHit(20, xPct, yPct, 'duck');
  };

  const handleHitPopSlot = (e: React.PointerEvent<HTMLButtonElement>, slotId: number) => {
    e.stopPropagation();
    if (phaseRef.current !== 'PLAYING') return;
    const slot = popSlots.find((s) => s.slotId === slotId);
    if (!slot || slot.state !== 'up' || slot.occupant === 'none') {
      handleArenaMiss(e as unknown as React.PointerEvent<HTMLDivElement>);
      return;
    }
    const { xPct, yPct } = getArenaCoords(e.clientX, e.clientY);
    if (!spendBullet(xPct, yPct)) return;

    const now = performance.now();
    if (slot.occupant === 'bandit') {
      setPopSlots((prev) =>
        prev.map((s) => (s.slotId === slotId ? { ...s, state: 'hit', hideAt: now + 450 } : s))
      );
      registerHit(30, xPct, yPct, 'bandit');
    } else {
      // Hit the Boss! Penalty -20, minimum total score 0, reset streak
      setPopSlots((prev) =>
        prev.map((s) => (s.slotId === slotId ? { ...s, state: 'hit', hideAt: now + 560 } : s))
      );
      streakRef.current = 0;
      setStreak(0);
      totalScoreRef.current = Math.max(0, totalScoreRef.current - 20);
      setTotalScore(totalScoreRef.current);
      stageScoreRef.current -= 20;
      setStageScore(stageScoreRef.current);
      stageBossHitsRef.current += 1;
      setStageBossHits(stageBossHitsRef.current);

      playBossPenalty();
      setShakeKey((k) => k + 1);
      addBurst(xPct, yPct, 'penalty');
      addFloat(xPct, yPct - 4, '-20', 'red', '打到老闆啦！');
    }
  };

  // Track mouse crosshair on desktop
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    setShowCrosshair(true);
    const { xPct, yPct } = getArenaCoords(e.clientX, e.clientY);
    setCrosshairPos({ x: xPct, y: yPct });
  };

  const handlePointerLeave = () => {
    setShowCrosshair(false);
  };

  const isComboActive = streak >= COMBO_THRESHOLD;
  const stageAccuracy = stageShots > 0 ? Math.round((stageHits / stageShots) * 100) : 0;

  return (
    <div className="relative min-h-screen w-full bg-[#1d120c] flex flex-col items-center justify-center px-2 sm:px-4 py-3 select-none overflow-hidden">
      {/* Subtle warm blurred ambiance behind arena */}
      <div className="fixed inset-0 -z-10 opacity-35">
        <img
          src={NIGHT_MARKET_BG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover blur-md scale-105"
        />
      </div>

      {/* Top Wooden Scoreboard HUD */}
      <header className="w-full max-w-5xl mb-2 sm:mb-3 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 rounded-2xl bg-[#3c2112] border-3 border-[#9b5d33] text-[#fff8eb] shadow-xl">
        {/* Stage & Player */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="font-display font-black text-lg sm:text-xl text-[#ffd666] whitespace-nowrap">
            第 {stageConfig.stage} / 3 關
          </div>
          <span className="hidden sm:inline text-[#b8865d] font-bold" aria-hidden="true">
            ·
          </span>
          <div className="hidden sm:block text-base font-bold text-[#f7e2be] truncate max-w-[140px]">
            {nickname}
          </div>
        </div>

        {/* Core live stats */}
        <div className="flex items-center gap-3 sm:gap-5 tabular-nums">
          {/* Timer */}
          <div
            className={`flex items-center gap-1.5 font-display font-black text-xl sm:text-2xl ${
              timeLeft <= 5 && phase === 'PLAYING'
                ? 'text-[#ff7875] animate-urgent-pulse'
                : 'text-[#fff8eb]'
            }`}
            aria-label={`剩餘時間 ${timeLeft} 秒`}
          >
            <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-[#ffd666]" />
            <span>{timeLeft}秒</span>
          </div>

          {/* Ammo */}
          <div className="flex items-center gap-1.5 font-display font-black text-xl sm:text-2xl text-[#fff8eb]">
            <span className="inline-block w-4 h-5 rounded-sm bg-[#d49a6a] border-2 border-[#fff3d1] shadow-sm" />
            <span>{ammo}發</span>
          </div>

          {/* Score */}
          <div className="flex items-center gap-1 font-display font-black text-xl sm:text-2xl text-[#ffd666]">
            <span>{totalScore}分</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '開啟音效' : '關閉音效'}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#5c331c] hover:bg-[#754326] text-[#fff8eb] border-2 border-[#b57a4a] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onExitToLobby}
            aria-label="回首頁"
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#5c331c] hover:bg-[#754326] text-[#fff8eb] border-2 border-[#b57a4a] transition-colors cursor-pointer"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Interactive Shooting Booth */}
      <div
        key={shakeKey}
        ref={arenaRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handleArenaMiss}
        className={`relative w-full max-w-5xl aspect-[4/3] sm:aspect-[16/10] lg:aspect-[16/9] max-h-[76vh] rounded-3xl overflow-hidden border-4 border-[#8c5028] shadow-[0_14px_40px_rgba(0,0,0,0.65)] ${
          shakeKey > 0 ? 'animate-booth-shake' : ''
        } ${showCrosshair && phase === 'PLAYING' ? 'cursor-none' : 'cursor-crosshair'}`}
        style={{ touchAction: 'manipulation' }}
      >
        {/* Booth Backdrop Image */}
        <img
          src={NIGHT_MARKET_BG}
          alt="夜市射擊攤位"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none scale-[1.08] sm:scale-[1.04]"
        />

        {/* Warm interior vignette so targets pop crisply */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(255,222,165,0.08) 0%, rgba(22,10,4,0.42) 100%)',
          }}
        />

        {/* Swaying accent lanterns at top edges */}
        <HangingLantern color="red" className="absolute -top-2 left-[4%] w-10 h-16 sm:w-14 sm:h-22" />
        <HangingLantern color="gold" className="absolute -top-2 right-[4%] w-10 h-16 sm:w-14 sm:h-22" slow />

        {/* Live Combo Indicator banner inside top center */}
        {phase === 'PLAYING' && streak >= 2 && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#b91c1c]/95 border-2 border-[#ffd666] text-[#fff8eb] font-display font-black text-base sm:text-xl shadow-lg whitespace-nowrap">
            <Flame className="w-5 h-5 text-[#ffd666]" />
            {isComboActive ? (
              <span className="tabular-nums">連中 {streak}！得分 2 倍！</span>
            ) : (
              <span className="tabular-nums">連中 {streak}，再 1 發加倍！</span>
            )}
          </div>
        )}

        {/* Ammo Cork Row at Bottom Counter (Visual cue) */}
        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-20 hidden sm:flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#3a2010]/85 border-2 border-[#b57a4a]">
          {Array.from({ length: stageConfig.maxAmmo }).map((_, idx) => {
            const loaded = idx < ammo;
            return (
              <span
                key={idx}
                className={`block w-3 h-4 rounded-sm transition-all duration-150 ${
                  loaded
                    ? 'bg-[#e3a873] border border-[#fff3d1] shadow-sm scale-100'
                    : 'bg-[#2a150a] border border-[#5c361e] scale-75 opacity-45'
                }`}
              />
            );
          })}
        </div>

        {/* STAGE 1: Static Cans on 2 Wooden Shelves */}
        {stageIndex === 0 && (
          <>
            {[0, 1].map((shelf) => {
              const shelfTop = shelf === 0 ? '44%' : '73%';
              const shelfCans = cans.filter((c) => c.shelf === shelf);
              return (
                <div
                  key={shelf}
                  className="absolute left-[10%] right-[10%] z-10 pointer-events-none"
                  style={{ top: shelfTop }}
                >
                  {/* Cans sitting right on shelf */}
                  <div className="relative w-full h-0">
                    {shelfCans.map((can) => (
                      <button
                        key={can.id}
                        type="button"
                        onPointerDown={(e) => handleHitCan(e, can.id)}
                        aria-label="射擊汽水罐"
                        className={`pointer-events-auto absolute bottom-0 -translate-x-1/2 w-[17%] sm:w-[13%] max-w-[96px] min-w-[54px] aspect-[80/102] p-0.5 focus:outline-none target-fall-hinge ${
                          can.fallen
                            ? 'target-fallen pointer-events-none'
                            : 'hover:scale-105 active:scale-95'
                        }`}
                        style={{
                          left: `${can.xPct}%`,
                          cursor: showCrosshair && phase === 'PLAYING' ? 'none' : 'crosshair',
                        }}
                      >
                        <CanTargetSVG variant={can.variant} fallen={can.fallen} />
                      </button>
                    ))}
                  </div>
                  {/* Wooden shelf plank */}
                  <div className="w-full h-4 sm:h-5 rounded-md wood-shelf border-2 border-[#4d2610]" />
                  {/* Shelf brackets */}
                  <div className="flex justify-between px-4 sm:px-8 pointer-events-none">
                    <div className="w-3.5 h-5 sm:h-6 bg-[#4d2610] rounded-b-sm" />
                    <div className="w-3.5 h-5 sm:h-6 bg-[#4d2610] rounded-b-sm" />
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* STAGE 2: Moving Ducks on 2 Wooden Rails */}
        {stageIndex === 1 && (
          <>
            {[0, 1].map((lane) => {
              const railTop = lane === 0 ? '45%' : '73%';
              const laneDucks = ducks.filter((d) => d.lane === lane);
              return (
                <div
                  key={lane}
                  className="absolute left-[6%] right-[6%] z-10 pointer-events-none"
                  style={{ top: railTop }}
                >
                  <div className="relative w-full h-0">
                    {laneDucks.map((duck) => (
                      <button
                        key={duck.id}
                        type="button"
                        onPointerDown={(e) => handleHitDuck(e, duck.id)}
                        aria-label="射擊移動小鴨"
                        className={`pointer-events-auto absolute -bottom-1 -translate-x-1/2 w-[16%] sm:w-[13%] max-w-[104px] min-w-[58px] aspect-square focus:outline-none target-fall-hinge ${
                          duck.fallen
                            ? 'target-fallen pointer-events-none'
                            : 'animate-duck-bob'
                        }`}
                        style={{
                          left: `${duck.xPct}%`,
                          cursor: showCrosshair && phase === 'PLAYING' ? 'none' : 'crosshair',
                        }}
                      >
                        <DuckTargetSVG direction={duck.direction} fallen={duck.fallen} />
                      </button>
                    ))}
                  </div>
                  {/* Blue wave rail + wooden trim */}
                  <div className="w-full h-4 sm:h-5 rounded-md bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#075985] border-2 border-[#3a2010] shadow-md" />
                  <div className="w-full h-2.5 sm:h-3 rounded-b-md wood-shelf" />
                </div>
              );
            })}
          </>
        )}

        {/* STAGE 3: Pop-up Bandits (+30) & Friendly Boss (-20) behind 2 Wooden Barriers */}
        {stageIndex === 2 && (
          <>
            {[0, 1].map((row) => {
              const rowTop = row === 0 ? '45%' : '75%';
              const rowSlots = popSlots.filter((s) => s.row === row);
              return (
                <div
                  key={row}
                  className="absolute left-[10%] right-[10%] z-10 pointer-events-none"
                  style={{ top: rowTop }}
                >
                  {/* Masked pop-up area clipped cleanly behind wooden barrier */}
                  <div className="relative w-full h-28 sm:h-36 -mt-28 sm:-mt-36 overflow-hidden">
                    {rowSlots.map((slot) => {
                      const isUp = slot.state === 'up';
                      const isHit = slot.state === 'hit';
                      const show = isUp || isHit;
                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          onPointerDown={(e) => handleHitPopSlot(e, slot.slotId)}
                          aria-label={slot.occupant === 'bandit' ? '射擊壞蛋' : '夜市老闆，別射！'}
                          className={`pointer-events-auto absolute bottom-0 -translate-x-1/2 w-[22%] sm:w-[17%] max-w-[116px] min-w-[66px] aspect-[96/108] focus:outline-none transition-transform duration-200 ease-out ${
                            show ? 'translate-y-[4%]' : 'translate-y-[115%] pointer-events-none'
                          } ${
                            isHit && slot.occupant === 'bandit'
                              ? 'target-fall-hinge target-fallen'
                              : isHit && slot.occupant === 'boss'
                                ? 'animate-boss-oops'
                                : ''
                          }`}
                          style={{
                            left: `${slot.xPct}%`,
                            cursor: showCrosshair && phase === 'PLAYING' ? 'none' : 'crosshair',
                          }}
                        >
                          {slot.occupant === 'boss' ? (
                            <BossTargetSVG oops={isHit} />
                          ) : (
                            <BanditTargetSVG fallen={isHit} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {/* Front wooden pop-up barrier ledge */}
                  <div className="relative w-full h-5 sm:h-6 rounded-md wood-shelf border-2 border-[#4d2610]" />
                </div>
              );
            })}
          </>
        )}

        {/* Cork bullet flying animations */}
        {corks.map((cork) => (
          <div
            key={cork.id}
            className="pointer-events-none absolute left-0 top-0 z-30 w-5 h-5 rounded-full bg-[#e3a873] border-2 border-[#6e3a19] shadow-md animate-cork-fly"
            style={
              {
                '--start-x': '50%',
                '--start-y': '102%',
                '--end-x': `${cork.endX}%`,
                '--end-y': `${cork.endY}%`,
              } as React.CSSProperties
            }
          />
        ))}

        {/* Impact rings & star bursts */}
        {bursts.map((burst) => (
          <div
            key={burst.id}
            className="pointer-events-none absolute z-30"
            style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
          >
            <div
              className={`w-14 h-14 rounded-full border-4 animate-puff-ring ${
                burst.kind === 'hit'
                  ? 'border-[#ffd666]'
                  : burst.kind === 'penalty'
                    ? 'border-[#ef4444]'
                    : 'border-[#fff8eb]/75'
              }`}
            />
            {burst.kind !== 'miss' &&
              [0, 60, 120, 180, 240, 300].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const dx = `${Math.round(Math.cos(rad) * 44)}px`;
                const dy = `${Math.round(Math.sin(rad) * 44)}px`;
                return (
                  <span
                    key={deg}
                    className={`absolute left-0 top-0 w-3 h-3 rounded-sm animate-star-burst ${
                      burst.kind === 'hit' ? 'bg-[#ffd666]' : 'bg-[#ef4444]'
                    }`}
                    style={{ '--dx': dx, '--dy': dy } as React.CSSProperties}
                  />
                );
              })}
          </div>
        ))}

        {/* Floating score popups */}
        {floats.map((fl) => (
          <div
            key={fl.id}
            className="pointer-events-none absolute z-40 animate-score-float text-center whitespace-nowrap"
            style={{ left: `${fl.xPct}%`, top: `${fl.yPct}%` }}
          >
            <div
              className={`font-display font-black text-3xl sm:text-4xl drop-shadow-[0_3px_0_rgba(58,32,16,0.95)] tabular-nums ${
                fl.tone === 'combo'
                  ? 'text-[#ffeb3b]'
                  : fl.tone === 'gold'
                    ? 'text-[#fff3c4]'
                    : fl.tone === 'red'
                      ? 'text-[#ff6b6b]'
                      : 'text-[#e5d5c5] text-xl sm:text-2xl'
              }`}
            >
              {fl.text}
            </div>
            {fl.subText && (
              <div className="font-display font-black text-sm sm:text-base text-[#fff8eb] drop-shadow-[0_2px_0_rgba(58,32,16,0.95)]">
                {fl.subText}
              </div>
            )}
          </div>
        ))}

        {/* Custom Desktop Mouse Crosshair */}
        {showCrosshair && phase === 'PLAYING' && (
          <div
            className="pointer-events-none absolute z-50 w-14 h-14 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${crosshairPos.x}%`, top: `${crosshairPos.y}%` }}
          >
            <CorkCrosshairSVG />
          </div>
        )}

        {/* STAGE INTRO OVERLAY */}
        {phase === 'STAGE_INTRO' && (
          <div
            className="absolute inset-0 z-50 bg-[#1a0d08]/72 backdrop-blur-[2px] flex items-center justify-center p-4"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="booth-card rounded-3xl p-6 sm:p-8 max-w-md w-full text-center animate-card-pop">
              <div className="mx-auto w-24 h-24 mb-3 flex items-center justify-center">
                {stageIndex === 0 && <CanTargetSVG variant={0} />}
                {stageIndex === 1 && <DuckTargetSVG direction={1} />}
                {stageIndex === 2 && (
                  <div className="flex items-center justify-center -space-x-2">
                    <div className="w-20 h-22">
                      <BanditTargetSVG />
                    </div>
                    <div className="w-20 h-22">
                      <BossTargetSVG />
                    </div>
                  </div>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#3a2010]">
                {stageConfig.title}
              </h2>
              <p className="mt-2 text-lg font-bold text-[#6d3d20]">{stageConfig.subtitle}</p>
              <p className="mt-1 text-base font-bold text-[#b54708] tabular-nums">
                限時 {stageConfig.durationSec} 秒 · 子彈 {stageConfig.maxAmmo} 發
              </p>

              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  startStage(stageIndex);
                }}
                className="mt-6 w-full py-4 px-6 rounded-2xl bg-[#d93829] hover:bg-[#e84435] active:translate-y-1 text-[#fff8eb] font-display text-2xl font-black border-b-[5px] border-[#8f1d14] active:border-b-[1px] shadow-lg transition-all cursor-pointer"
              >
                開槍開始！
              </button>
            </div>
          </div>
        )}

        {/* STAGE CLEAR OVERLAY */}
        {phase === 'STAGE_CLEAR' && (
          <div
            className="absolute inset-0 z-50 bg-[#1a0d08]/72 backdrop-blur-[2px] flex items-center justify-center p-4"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="booth-card rounded-3xl p-6 sm:p-8 max-w-md w-full text-center animate-card-pop">
              <h2 className="font-display text-3xl sm:text-4xl font-black text-[#c92a22]">
                第 {stageConfig.stage} 關完成！
              </h2>

              <div className="mt-5 grid grid-cols-3 gap-2 text-center bg-[#f4e6cc] rounded-2xl p-4 border-2 border-[#d4b287] tabular-nums">
                <div>
                  <div className="text-sm font-bold text-[#7c4a26]">本關得分</div>
                  <div className="font-display text-2xl font-black text-[#3a2010]">
                    {stageScore >= 0 ? `+${stageScore}` : stageScore}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#7c4a26]">命中率</div>
                  <div className="font-display text-2xl font-black text-[#3a2010]">
                    {stageAccuracy}%
                  </div>
                </div>
                <div>
                  <div className="text-sm font-bold text-[#7c4a26]">總分</div>
                  <div className="font-display text-2xl font-black text-[#c92a22]">
                    {totalScore}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const next = (stageIndex + 1) as 0 | 1 | 2;
                  setStageIndex(next);
                  stageIndexRef.current = next;
                  setTimeLeft(STAGE_CONFIGS[next].durationSec);
                  setAmmo(STAGE_CONFIGS[next].maxAmmo);
                  setPhase('STAGE_INTRO');
                  phaseRef.current = 'STAGE_INTRO';
                }}
                className="mt-6 w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#f4a900] hover:bg-[#ffba1a] active:translate-y-1 text-[#3a2010] font-display text-2xl font-black border-b-[5px] border-[#b57900] active:border-b-[1px] shadow-lg transition-all cursor-pointer"
              >
                <span>前進第 {stageConfig.stage + 1} 關</span>
                <ArrowRight className="w-7 h-7" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Concise mobile/desktop hint bar below booth */}
      <div className="mt-2 sm:mt-3 text-center text-sm sm:text-base font-bold text-[#f3dfb8] tabular-nums">
        {stageConfig.subtitle} · 連中 3 次以上得分 2 倍
      </div>
    </div>
  );
}
