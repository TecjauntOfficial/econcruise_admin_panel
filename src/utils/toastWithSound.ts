// utils/toastWithSound.ts
import { toast } from 'sonner';

const useSpeech = true; // Set false to only use audio files

const playVoice = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 1;
  utterance.pitch = 1;

  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.name.includes('Google') || v.lang === 'en-US');

  if (voice) utterance.voice = voice;

  window.speechSynthesis.speak(utterance);
};

const playSound = (type: 'success' | 'error', message: string) => {
  // If voice is enabled, use speech
  if (useSpeech) {
    playVoice(message);
  } else {
    const audio = new Audio(`/sounds/${type}.mp3`);
    audio.play().catch(console.error);
  }
};

export const toastWithSound = {
  success: (message: string) => {
    playSound('success', message);
    toast.success(message);
  },
  error: (message: string) => {
    playSound('error', message);
    toast.error(message);
  },
};
