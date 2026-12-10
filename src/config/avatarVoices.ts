export interface AvatarVoiceProfile {
  avatarId: 'avatar-1' | 'avatar-2' | 'avatar-3' | 'avatar-4';
  zone: string;
  instructorName: string;
  gender: 'Male' | 'Female';
  geminiVoice: 'Charon' | 'Aoede' | 'Puck' | 'Leda';
  tone: string;
  audioFile: string;
}

/**
 * Locked Gemini TTS Voice Roster for all 4 SAGMA Virtual Mill Instructors.
 * Every future machine module in each zone inherits its locked instructor voice.
 */
export const SAGMA_AVATAR_VOICES: Record<string, AvatarVoiceProfile> = {
  zone1: {
    avatarId: 'avatar-1',
    zone: 'Zone 1: Intake & Cleaning',
    instructorName: 'Thabo Mokoena',
    gender: 'Male',
    geminiVoice: 'Charon',
    tone: 'Warm, authoritative, clear',
    audioFile: '/media/destoner_avatar1_gemini.mp3',
  },
  zone2: {
    avatarId: 'avatar-2',
    zone: 'Zone 2: Vertical Lift & Conditioning',
    instructorName: 'Naledi Louw',
    gender: 'Female',
    geminiVoice: 'Aoede',
    tone: 'Crisp, engaging, steady',
    audioFile: '/media/elevator_avatar2_gemini.mp3',
  },
  zone3: {
    avatarId: 'avatar-3',
    zone: 'Zone 3: Milling & Sifting',
    instructorName: 'Sipho Dlamini',
    gender: 'Male',
    geminiVoice: 'Puck',
    tone: 'Energetic, practical',
    audioFile: '/media/milling_avatar3_gemini.mp3',
  },
  zone4: {
    avatarId: 'avatar-4',
    zone: 'Zone 4: Dosing, Bagging Carousels & Dispatch',
    instructorName: 'Annelize van der Merwe',
    gender: 'Female',
    geminiVoice: 'Leda',
    tone: 'Welcoming, motivating',
    audioFile: '/media/bagging_avatar4_gemini.mp3',
  },
};
