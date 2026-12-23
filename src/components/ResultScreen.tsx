import React, { useEffect } from 'react';
import { RotateCcw, Home, Trophy, Crosshair, Flame } from 'lucide-react';
import { GameSummary, NIGHT_MARKET_BG, PRIZES } from '../types/game';
import { playFanfare } from '../utils/sound';
import { HangingLantern } from './Targets';

interface ResultScreenProps {
  nickname: string;
  summary: GameSummary;
  highScore: number;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export function ResultScreen({
  nickname,
  summary,
  highScore,
  onPlayAgain,
  onBackToLobby,
}: ResultScreenProps) {
  useEffect(() => {
    playFanfare(summary.earnedPrize !== null);
  }, [summary.earnedPrize]);

  const stageNames: Record<1 | 2 | 3, string> = {
    1: '第 1 關（罐子）',
    2: '第 2 關（小鴨）',
    3: '第 3 關（冒頭）',
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center justify-center px-4 py-8">
      {/* Night market backdrop */}
      <div className="fixed inset-0 -z-10">
        <img
          src={NIGHT_MARKET_BG}
          alt="台灣夜市射擊攤位背景"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#1a0d08]/68 backdrop-blur-[2px]" />
      </div>

      <HangingLantern color="red" className="hidden md:block fixed top-0 left-8 w-16 h-24 z-0" />
      <HangingLantern color="gold" className="hidden md:block fixed top-0 right-8 w-16 h-24 z-0" slow />

      <main className="relative z-10 w-full max-w-2xl booth-card rounded-3xl p-6 sm:p-8 animate-card-pop">
        {/* Title & New Record notice */}
        <div className="text-center">
          <h1 className="font-display text-3xl sm:text-5xl font-black text-[#3a2010]">
            遊戲結算！
          </h1>
          <p className="mt-2 text-lg font-bold text-[#6d3d20]">
            {nickname} 的挑戰成績
            {summary.isNewRecord && (
              <span className="ml-2 text-[#c92a22] font-black">刷新最高分啦！</span>
            )}
          </p>
        </div>

        {/* Big Score & Core Metrics */}
        <div className="mt-5 rounded-2xl bg-[#4d2610] text-[#fff8eb] p-5 border-4 border-[#f4a900] text-center">
          <div className="text-base font-bold text-[#ffd666]">最終總分</div>
          <div className="font-display text-6xl sm:text-7xl font-black tabular-nums leading-none mt-1">
            {summary.totalScore}
          </div>
          <div className="mt-4 pt-3 border-t border-[#7c4421] grid grid-cols-3 gap-2 text-center tabular-nums">
            <div>
              <div className="text-xs sm:text-sm font-bold text-[#f3d9a4] flex items-center justify-center gap-1">
                <Crosshair className="w-4 h-4" />
                命中率
              </div>
              <div className="font-display text-2xl sm:text-3xl font-black text-[#fff8eb]">
                {summary.accuracy}%
              </div>
              <div className="text-xs text-[#e5c391]">
                {summary.totalHits} / {summary.totalShots} 發
              </div>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-[#f3d9a4] flex items-center justify-center gap-1">
                <Flame className="w-4 h-4" />
                最高連擊
              </div>
              <div className="font-display text-2xl sm:text-3xl font-black text-[#ffd666]">
                {summary.maxStreak}
              </div>
              <div className="text-xs text-[#e5c391]">次連續命中</div>
            </div>
            <div>
              <div className="text-xs sm:text-sm font-bold text-[#f3d9a4] flex items-center justify-center gap-1">
                <Trophy className="w-4 h-4" />
                歷史最高
              </div>
              <div className="font-display text-2xl sm:text-3xl font-black text-[#fff8eb]">
                {highScore}
              </div>
              <div className="text-xs text-[#e5c391]">分</div>
            </div>
          </div>
        </div>

        {/* Earned Prize Showcase */}
        <div className="mt-5 rounded-2xl bg-[#fff2cc] border-3 border-[#d99100] p-4 sm:p-5">
          {summary.earnedPrize ? (
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-[#fff8eb] border-2 border-[#e0b86b] overflow-hidden shrink-0 shadow-md">
                <img
                  src={summary.earnedPrize.image}
                  alt={summary.earnedPrize.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1">
                <p className="text-base font-bold text-[#b54708]">恭喜帶回家！</p>
                <h2 className="font-display text-3xl font-black text-[#c92a22]">
                  {summary.earnedPrize.name}
                </h2>
                <p className="mt-1 text-base font-bold text-[#522f1c]">
                  {summary.earnedPrize.description}，已收進你的「我的獎品」！
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-2">
              <h2 className="font-display text-2xl font-black text-[#6d3d20]">
                差一點就能換獎品囉！
              </h2>
              <p className="mt-1 text-base font-bold text-[#8b532e] tabular-nums">
                再多得 {100 - summary.totalScore} 分就能把「{PRIZES[0].name}」帶回家，再挑戰一次吧！
              </p>
            </div>
          )}
        </div>

        {/* Per-Stage Breakdown */}
        <div className="mt-5 space-y-2">
          {summary.stageResults.map((r) => {
            const acc = r.shots > 0 ? Math.round((r.hits / r.shots) * 100) : 0;
            return (
              <div
                key={r.stage}
                className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#f5e7ce] border-2 border-[#d4b287] text-base font-bold tabular-nums"
              >
                <span className="text-[#3a2010]">{stageNames[r.stage]}</span>
                <div className="flex items-center gap-3 text-[#6d3d20]">
                  <span>
                    {r.hits}/{r.shots} 中 ({acc}%)
                  </span>
                  <span className="font-display font-black text-[#c92a22] min-w-[54px] text-right">
                    {r.scoreEarned >= 0 ? `+${r.scoreEarned}` : r.scoreEarned}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#d93829] hover:bg-[#e84435] active:translate-y-1 text-[#fff8eb] font-display text-2xl font-black border-b-[5px] border-[#8f1d14] active:border-b-[1px] shadow-lg transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-6 h-6" />
            <span>再玩一次</span>
          </button>

          <button
            type="button"
            onClick={onBackToLobby}
            className="flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#f3e3c6] hover:bg-[#f4a900] active:translate-y-1 text-[#3a2010] font-display text-2xl font-black border-2 border-[#8c522a] border-b-[5px] active:border-b-[2px] shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <Home className="w-6 h-6" />
            <span>回首頁</span>
          </button>
        </div>
      </main>
    </div>
  );
}
