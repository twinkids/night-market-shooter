import React from 'react';
import { LogOut, Play, Trophy, Volume2, VolumeX, Award } from 'lucide-react';
import { NIGHT_MARKET_BG, PRIZES, PlayerProfile } from '../types/game';
import { BanditTargetSVG, BossTargetSVG, CanTargetSVG, DuckTargetSVG, HangingLantern } from './Targets';

interface LobbyScreenProps {
  profile: PlayerProfile;
  muted: boolean;
  onToggleMute: () => void;
  onStartGame: () => void;
  onLogout: () => void;
}

export function LobbyScreen({
  profile,
  muted,
  onToggleMute,
  onStartGame,
  onLogout,
}: LobbyScreenProps) {
  const totalPrizesCount =
    profile.prizes.keychain + profile.prizes.doll + profile.prizes.bear;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden pb-10">
      {/* Night market booth backdrop */}
      <div className="fixed inset-0 -z-10">
        <img
          src={NIGHT_MARKET_BG}
          alt="台灣夜市射擊攤位背景"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#1a0d08]/62 backdrop-blur-[2px]" />
      </div>

      {/* Hanging festive lanterns */}
      <HangingLantern color="red" className="hidden lg:block fixed top-0 left-5 w-16 h-24 z-0" />
      <HangingLantern color="gold" className="hidden lg:block fixed top-0 right-5 w-16 h-24 z-0" slow />

      {/* Top Navigation Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-4 sm:pt-6 flex items-center justify-between gap-4">
        <div className="font-display text-2xl sm:text-3xl font-black text-[#fff8eb] drop-shadow-[0_2px_0_#4d2610] whitespace-nowrap shrink-0">
          夜市神射手
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '開啟音效' : '關閉音效'}
            className="flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#fff8eb] hover:bg-[#ffe8b3] text-[#3a2010] border-2 border-[#7c4421] shadow-[0_3px_0_#4d2610] transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#fff8eb] hover:bg-[#ffe8b3] text-[#3a2010] font-bold text-base sm:text-lg border-2 border-[#7c4421] shadow-[0_3px_0_#4d2610] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-5 h-5" />
            <span>登出</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-5xl mx-auto px-4 mt-5 sm:mt-7 space-y-6">
        {/* Welcome Hero Banner + Start CTA + High Score */}
        <section className="booth-card rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left space-y-3 flex-1">
            <h1 className="font-display text-3xl sm:text-5xl font-black text-[#3a2010] leading-tight text-balance">
              歡迎光臨，
              <span className="text-[#c92a22]">{profile.nickname}</span>！
            </h1>
            <p className="text-lg sm:text-xl font-bold text-[#6d3d20]">
              準備好了嗎？3 關挑戰、每關 30 秒 15 發軟木塞！
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                type="button"
                onClick={onStartGame}
                className="w-full sm:w-auto flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-[#d93829] hover:bg-[#eb4637] active:translate-y-1 text-[#fff8eb] font-display text-2xl sm:text-3xl font-black border-b-[6px] border-[#8f1d14] active:border-b-[2px] shadow-xl transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="w-8 h-8 fill-current" />
                <span>開始遊戲</span>
              </button>
            </div>
          </div>

          {/* High score wooden scoreboard */}
          <div className="w-full lg:w-72 rounded-2xl bg-[#4d2610] text-[#fff8eb] p-5 border-4 border-[#f4a900] text-center shadow-inner shrink-0">
            <div className="flex items-center justify-center gap-2 text-[#ffd666] font-display font-black text-lg">
              <Trophy className="w-6 h-6" />
              <span>目前最高分</span>
            </div>
            <div className="mt-1 font-display text-5xl sm:text-6xl font-black text-[#fff8eb] tabular-nums tracking-tight">
              {profile.highScore}
            </div>
            <div className="mt-3 pt-3 border-t border-[#7c4421] flex items-center justify-center gap-3 text-sm sm:text-base font-bold text-[#f3d9a4] tabular-nums">
              <span>最佳命中 {profile.bestAccuracy}%</span>
              <span aria-hidden="true">·</span>
              <span>已玩 {profile.gamesPlayed} 場</span>
            </div>
          </div>
        </section>

        {/* How to Play & Prizes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 玩法說明 */}
          <section className="lg:col-span-6 booth-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black text-[#3a2010] mb-4">
                玩法說明
              </h2>

              <div className="space-y-3">
                {/* Stage 1 */}
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#f7ebd4] border-2 border-[#d4b287]">
                  <div className="w-14 h-14 shrink-0">
                    <CanTargetSVG variant={0} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-black text-[#3a2010]">
                      第 1 關：不動罐子
                    </h3>
                    <p className="text-base font-bold text-[#6d3d20]">
                      打倒每個 <span className="text-[#c92a22] tabular-nums">+10 分</span>
                    </p>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#f7ebd4] border-2 border-[#d4b287]">
                  <div className="w-14 h-14 shrink-0">
                    <DuckTargetSVG direction={1} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-black text-[#3a2010]">
                      第 2 關：移動小鴨
                    </h3>
                    <p className="text-base font-bold text-[#6d3d20]">
                      打中每隻 <span className="text-[#c92a22] tabular-nums">+20 分</span>
                    </p>
                  </div>
                </div>

                {/* Stage 3 */}
                <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#f7ebd4] border-2 border-[#d4b287]">
                  <div className="flex items-center -space-x-2 shrink-0">
                    <div className="w-12 h-14">
                      <BanditTargetSVG />
                    </div>
                    <div className="w-12 h-14">
                      <BossTargetSVG />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-black text-[#3a2010]">
                      第 3 關：冒頭大挑戰
                    </h3>
                    <p className="text-base font-bold text-[#6d3d20]">
                      壞蛋 <span className="text-[#c92a22] tabular-nums">+30 分</span>，誤打老闆{' '}
                      <span className="text-[#2e7d32] tabular-nums">-20 分</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t-2 border-dashed border-[#d9b991] space-y-1.5 text-base font-bold text-[#522f1c]">
              <p>連中 3 次以上，得分立刻變 2 倍！射偏重新計算。</p>
              <p>電腦移動滑鼠點擊開槍，手機直接點目標射擊。</p>
              <p>總分最低為 0 分，每關限時 30 秒、15 發子彈。</p>
            </div>
          </section>

          {/* 我的獎品 */}
          <section className="lg:col-span-6 booth-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-2 mb-4">
                <h2 className="font-display text-2xl sm:text-3xl font-black text-[#3a2010]">
                  我的獎品
                </h2>
                <span className="text-base font-bold text-[#8b532e] tabular-nums flex items-center gap-1">
                  <Award className="w-5 h-5 text-[#d98200]" />
                  共 {totalPrizesCount} 件
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
                {PRIZES.map((prize) => {
                  const count = profile.prizes[prize.id];
                  const unlocked = count > 0;
                  return (
                    <div
                      key={prize.id}
                      className={`flex items-center gap-4 p-3 rounded-2xl border-2 transition-colors ${
                        unlocked
                          ? 'bg-[#fff2cc] border-[#d99100]'
                          : 'bg-[#f4ead8] border-[#d4b287]'
                      }`}
                    >
                      <div className="relative w-20 h-20 rounded-xl bg-[#fff8eb] border-2 border-[#e0c69f] overflow-hidden shrink-0">
                        <img
                          src={prize.image}
                          alt={prize.name}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain ${unlocked ? '' : 'opacity-45 grayscale'}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-xl font-black text-[#3a2010] truncate">
                            {prize.name}
                          </h3>
                          <span
                            className={`font-display text-lg font-black tabular-nums shrink-0 ${
                              unlocked ? 'text-[#c92a22]' : 'text-[#8c6b4e]'
                            }`}
                          >
                            {unlocked ? `× ${count}` : '未獲得'}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base font-bold text-[#7c4a26] truncate">
                          {prize.description}
                        </p>
                        <p className="text-sm font-bold text-[#b54708] tabular-nums">
                          兌換門檻：{prize.minScore} 分
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t-2 border-dashed border-[#d9b991] text-base font-bold text-[#6d3d20]">
              最高分與所有獎品都會自動保存在這台瀏覽器裡喔！
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
