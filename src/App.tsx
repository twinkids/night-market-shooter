import React, { useEffect, useState } from 'react';
import { AppScreen, GameSummary, PlayerProfile } from './types/game';
import {
  getRecentNicknames,
  getSavedNickname,
  loadOrCreateProfile,
  recordGameResult,
  setSavedNickname,
} from './utils/storage';
import { isSoundMuted, setSoundMuted, unlockAudio } from './utils/sound';
import { LoginScreen } from './components/LoginScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { BoothScene } from './components/BoothScene';
import { ResultScreen } from './components/ResultScreen';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('LOGIN');
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [recentNicknames, setRecentNicknames] = useState<string[]>([]);
  const [lastSummary, setLastSummary] = useState<GameSummary | null>(null);
  const [muted, setMuted] = useState<boolean>(isSoundMuted());
  const [gameKey, setGameKey] = useState<number>(1);

  useEffect(() => {
    setRecentNicknames(getRecentNicknames());
    const saved = getSavedNickname();
    if (saved) {
      const loaded = loadOrCreateProfile(saved);
      setProfile(loaded);
      setScreen('LOBBY');
    }
  }, []);

  const handleLogin = (nickname: string) => {
    unlockAudio();
    const loaded = loadOrCreateProfile(nickname);
    setSavedNickname(loaded.nickname);
    setProfile(loaded);
    setRecentNicknames(getRecentNicknames());
    setScreen('LOBBY');
  };

  const handleLogout = () => {
    setSavedNickname(null);
    setProfile(null);
    setLastSummary(null);
    setRecentNicknames(getRecentNicknames());
    setScreen('LOGIN');
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const handleStartGame = () => {
    unlockAudio();
    setGameKey((k) => k + 1);
    setLastSummary(null);
    setScreen('PLAYING');
  };

  const handleFinishGame = (summary: GameSummary) => {
    if (!profile) return;
    const { profile: updated, isNewRecord } = recordGameResult(
      profile.nickname,
      summary.totalScore,
      summary.accuracy,
      summary.earnedPrize ? summary.earnedPrize.id : null
    );
    setProfile(updated);
    setLastSummary({ ...summary, isNewRecord });
    setScreen('RESULTS');
  };

  const handleBackToLobby = () => {
    setScreen('LOBBY');
  };

  if (screen === 'LOGIN' || !profile) {
    return <LoginScreen recentNicknames={recentNicknames} onLogin={handleLogin} />;
  }

  if (screen === 'LOBBY') {
    return (
      <LobbyScreen
        profile={profile}
        muted={muted}
        onToggleMute={handleToggleMute}
        onStartGame={handleStartGame}
        onLogout={handleLogout}
      />
    );
  }

  if (screen === 'PLAYING') {
    return (
      <BoothScene
        key={gameKey}
        nickname={profile.nickname}
        muted={muted}
        onToggleMute={handleToggleMute}
        onFinishGame={handleFinishGame}
        onExitToLobby={handleBackToLobby}
      />
    );
  }

  if (screen === 'RESULTS' && lastSummary) {
    return (
      <ResultScreen
        nickname={profile.nickname}
        summary={lastSummary}
        highScore={profile.highScore}
        onPlayAgain={handleStartGame}
        onBackToLobby={handleBackToLobby}
      />
    );
  }

  return null;
}
