import { UserProfile, UserAnswer } from "../types";

const STORAGE_KEY_PREFIX = 'prac_master_profile_';

export const getUserProfile = (email: string): UserProfile => {
  const stored = localStorage.getItem(`${STORAGE_KEY_PREFIX}${email}`);
  if (stored) {
    const profile = JSON.parse(stored);
    // Migration for existing profiles missing new fields
    if (!profile.educationLevel) profile.educationLevel = "";
    if (!profile.difficultyPreference) profile.difficultyPreference = "";
    return profile;
  }
  // Default new profile
  return {
    email,
    name: email.split('@')[0],
    educationLevel: "", // Empty triggers onboarding
    difficultyPreference: "",
    totalSessions: 0,
    averageScore: 0,
    strengths: [],
    weaknesses: [],
  };
};

export const updateUserProfileSettings = (
  email: string,
  name: string,
  educationLevel: string,
  difficultyPreference: string
): UserProfile => {
  const currentProfile = getUserProfile(email);
  const newProfile = {
    ...currentProfile,
    name,
    educationLevel,
    difficultyPreference
  };
  localStorage.setItem(`${STORAGE_KEY_PREFIX}${email}`, JSON.stringify(newProfile));
  return newProfile;
};

export const updateUserProfileStats = (
  email: string, 
  currentProfile: UserProfile, 
  sessionHistory: UserAnswer[],
  updatedStrengths: string[],
  updatedWeaknesses: string[],
  currentTopic: string
): UserProfile => {
  
  // Calculate new stats
  const correctCount = sessionHistory.filter(h => h.isCorrect).length;
  const currentScore = (correctCount / sessionHistory.length) * 100 || 0;
  
  const newTotalSessions = currentProfile.totalSessions + 1;
  // Moving average for score
  const newAverageScore = Math.round(
    ((currentProfile.averageScore * currentProfile.totalSessions) + currentScore) / newTotalSessions
  );

  const newProfile: UserProfile = {
    ...currentProfile,
    totalSessions: newTotalSessions,
    averageScore: newAverageScore,
    strengths: updatedStrengths,
    weaknesses: updatedWeaknesses,
    lastTopic: currentTopic
  };

  localStorage.setItem(`${STORAGE_KEY_PREFIX}${email}`, JSON.stringify(newProfile));
  return newProfile;
};

export const resetUserProfileMemory = (email: string): UserProfile => {
  // Keep the identity settings, wipe the learning data
  const current = getUserProfile(email);
  
  const newProfile: UserProfile = {
    email,
    name: current.name,
    educationLevel: current.educationLevel,
    difficultyPreference: current.difficultyPreference,
    totalSessions: 0,
    averageScore: 0,
    strengths: [],
    weaknesses: [],
  };
  localStorage.setItem(`${STORAGE_KEY_PREFIX}${email}`, JSON.stringify(newProfile));
  return newProfile;
};
