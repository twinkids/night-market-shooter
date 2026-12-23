import React, { useState } from 'react';
import { Crosshair, ArrowRight } from 'lucide-react';
import { NIGHT_MARKET_BG, PRIZES } from '../types/game';
import { HangingLantern } from './Targets';

interface LoginScreenProps {
  recentNicknames: string[];
  onLogin: (nickname: string) => void;
}

export function LoginScreen({ recentNicknames, onLogin }: LoginScreenProps) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      setError('請先輸入你的暱稱再入場喔！');
      return;
    }
    if (trimmed.length > 12) {
      setError('暱稱最多 12 個字喔！');
      return;
    }
    setError('');
    onLogin(trimmed);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-4 py-8">
      {/* Night market backdrop */}
      <div className="fixed inset-0 -z-10">
        <img
          src={NIGHT_MARKET_BG}
          alt="台灣夜市射擊攤位背景"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#1a0d08]/55 backdrop-blur-[2px]" />
      </div>

      {/* Hanging festive lanterns */}
      <HangingLantern color="red" className="hidden sm:block fixed top-0 left-6 w-16 h-24 z-0" />
      <HangingLantern color="gold" className="hidden md:block fixed top-0 left-28 w-12 h-20 z-0" slow />
      <HangingLantern color="red" className="hidden sm:block fixed top-0 right-6 w-16 h-24 z-0" slow />
      <HangingLantern color="gold" className="hidden md:block fixed top-0 right-28 w-12 h-20 z-0" />

      <main className="relative z-10 w-full max-w-lg animate-card-pop">
        {/* Top wooden signboard title */}
        <div className="mx-auto mb-5 text-center">
          <div className="inline-flex items-center justify-center gap-3 px-7 py-3 rounded-2xl bg-[#c92a22] border-4 border-[#f7c948] shadow-[0_6px_0_#6b120d,0_12px_28px_rgba(0,0,0,0.5)]">
            <Crosshair className="w-8 h-8 text-[#fff3c4] shrink-0" />
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-wider text-[#fff8eb] drop-shadow-[0_2px_0_#6b120d]">
              夜市神射手
            </h1>
          </div>
          <p className="mt-3 text-base sm:text-lg font-bold text-[#fff1cf] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            軟木塞射擊攤開張啦！連中 3 發得分加倍換大熊
          </p>
        </div>

        {/* Login wooden card */}
        <div className="booth-card rounded-3xl p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="nickname-input"
                className="block font-display text-xl sm:text-2xl font-black text-[#3a2010] mb-2"
              >
                請問大名？（不用密碼）
              </label>
              <input
                id="nickname-input"
                type="text"
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (error) setError('');
                }}
                maxLength={12}
                placeholder="輸入暱稱，例如：夜市小王子"
                autoComplete="off"
                autoFocus
                className="w-full px-5 py-4 rounded-2xl bg-white border-3 border-[#b57a4a] text-xl font-bold text-[#3a2010] placeholder:text-[#a68367] focus:outline-none focus:border-[#d93829] focus:ring-4 focus:ring-[#f4a900]/35 transition-colors"
              />
              {error && (
                <p className="mt-2 text-base font-bold text-[#c62828]" role="alert">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-2xl bg-[#d93829] hover:bg-[#e84435] active:translate-y-1 text-[#fff8eb] font-display text-2xl font-black border-b-[5px] border-[#8f1d14] active:border-b-[1px] shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              <span>進入攤位</span>
              <ArrowRight className="w-7 h-7" />
            </button>
          </form>

          {recentNicknames.length > 0 && (
            <div className="mt-6 pt-5 border-t-2 border-dashed border-[#d9b991]">
              <p className="text-sm font-bold text-[#7c4a26] mb-3">之前的神射手：</p>
              <div className="flex flex-wrap gap-2">
                {recentNicknames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onLogin(name)}
                    className="px-4 py-2 rounded-xl bg-[#f3e3c6] hover:bg-[#f4a900] text-[#3a2010] font-bold text-base border-2 border-[#b57a4a] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Mini prize preview strip */}
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {PRIZES.map((prize) => (
            <div
              key={prize.id}
              className="rounded-2xl bg-[#fff8eb]/95 border-2 border-[#8c522a] p-2.5 text-center shadow-lg"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-xl overflow-hidden bg-[#fff8eb]">
                <img
                  src={prize.image}
                  alt={prize.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="mt-1 font-display font-black text-sm sm:text-base text-[#3a2010] truncate">
                {prize.name}
              </p>
              <p className="text-xs sm:text-sm font-bold text-[#b54708] tabular-nums">
                {prize.minScore} 分
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
