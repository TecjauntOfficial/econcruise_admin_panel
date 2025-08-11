'use client';
import React, { useEffect, useState } from 'react';

interface AiSoundGeneratorProps {
    text: string;
    voiceName?: string; // Optional: specific voice to use
    lang?: string; // Default language
    rate?: number; // Speed
    pitch?: number; // Pitch
    play?: boolean; // Trigger to play sound
}

export default function AiSoundGenerator({
    text,
    voiceName,
    lang = 'en-US',
    rate = 1,
    pitch = 1,
    play = true,
}: AiSoundGeneratorProps) {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            const loadVoices = () => {
                const availableVoices = window.speechSynthesis.getVoices();
                setVoices(availableVoices);
            };

            if (window.speechSynthesis.getVoices().length > 0) {
                loadVoices();
            } else {
                window.speechSynthesis.onvoiceschanged = loadVoices;
            }
        }
    }, []);

    useEffect(() => {
        if (play && text) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = rate;
            utterance.pitch = pitch;

            const selectedVoice = voices.find(v => v.name === voiceName);
            if (selectedVoice) utterance.voice = selectedVoice;

            window.speechSynthesis.speak(utterance);
        }
    }, [play, text, voices]);

    return null; // No visual output
}
