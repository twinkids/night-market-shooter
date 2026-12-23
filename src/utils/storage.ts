import { PlayerProfile, PrizeId } from '../types/game';

const STORAGE_CURRENT_USER = 'nightmarket_shooter_current_user';
const STORAGE_PROFILES = 'nightmarket_shooter_profiles';

type ProfilesMap = Record<string, PlayerProfile>;

function readProfiles(): ProfilesMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as ProfilesMap;
    }
    return {};
  } catch {
    return {};
  }
}

function writeProfiles(profiles: ProfilesMap): void {
  try {
    window.localStorage.setItem(STORAGE_PROFILES, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function createEmptyProfile(nickname: string): PlayerProfile {
  return {
    nickname,
    highScore: 0,
    bestAccuracy: 0,
    gamesPlayed: 0,
    prizes: {
      keychain: 0,
      doll: 0,
      bear: 0,
    },
    lastPlayedAt: new Date().toISOString(),
  };
}

export function getSavedNickname(): string | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_CURRENT_USER);
    return saved && saved.trim().length > 0 ? saved.trim() : null;
  } catch {
    return null;
  }
}

export function setSavedNickname(nickname: string | null): void {
  try {
    if (nickname) {
      window.localStorage.setItem(STORAGE_CURRENT_USER, nickname.trim());
    } else {
      window.localStorage.removeItem(STORAGE_CURRENT_USER);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getRecentNicknames(): string[] {
  const profiles = readProfiles();
  return Object.values(profiles)
    .sort((a, b) => new Date(b.lastPlayedAt).getTime() - new Date(a.lastPlayedAt).getTime())
    .slice(0, 4)
    .map((p) => p.nickname);
}

export function loadOrCreateProfile(nickname: string): PlayerProfile {
  const cleanName = nickname.trim();
  const profiles = readProfiles();
  const existing = profiles[cleanName];
  if (existing) {
    return {
      nickname: cleanName,
      highScore: Number(existing.highScore) || 0,
      bestAccuracy: Number(existing.bestAccuracy) || 0,
      gamesPlayed: Number(existing.gamesPlayed) || 0,
      prizes: {
        keychain: Number(existing.prizes?.keychain) || 0,
        doll: Number(existing.prizes?.doll) || 0,
        bear: Number(existing.prizes?.bear) || 0,
      },
      lastPlayedAt: existing.lastPlayedAt || new Date().toISOString(),
    };
  }
  const fresh = createEmptyProfile(cleanName);
  profiles[cleanName] = fresh;
  writeProfiles(profiles);
  return fresh;
}

export function recordGameResult(
  nickname: string,
  score: number,
  accuracy: number,
  awardedPrizeId: PrizeId | null
): { profile: PlayerProfile; isNewRecord: boolean } {
  const cleanName = nickname.trim();
  const profiles = readProfiles();
  const current = loadOrCreateProfile(cleanName);

  const isNewRecord = score > current.highScore;
  const updated: PlayerProfile = {
    nickname: cleanName,
    highScore: Math.max(current.highScore, score),
    bestAccuracy: Math.max(current.bestAccuracy, accuracy),
    gamesPlayed: current.gamesPlayed + 1,
    prizes: { ...current.prizes },
    lastPlayedAt: new Date().toISOString(),
  };

  if (awardedPrizeId) {
    updated.prizes[awardedPrizeId] = (updated.prizes[awardedPrizeId] || 0) + 1;
  }

  profiles[cleanName] = updated;
  writeProfiles(profiles);

  return { profile: updated, isNewRecord };
}
