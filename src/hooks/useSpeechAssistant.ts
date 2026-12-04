import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEvent extends Event {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

export function useSpeechAssistant() {
  const RecognitionCtor =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : undefined;
  const speechSupported = Boolean(RecognitionCtor);
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        if (ttsSupported) window.speechSynthesis.cancel();
      } catch {
        // ignore cleanup errors
      }
    };
  }, [ttsSupported]);

  const startListening = useCallback(
    (lang: 'hi-IN' | 'en-IN' = 'hi-IN') => {
      setVoiceError(null);
      if (!RecognitionCtor) {
        setVoiceError('Browser Web Speech Recognition is unavailable in this browser. Using editable demo transcript fallback.');
        return false;
      }

      try {
        const rec = new RecognitionCtor();
        rec.lang = lang;
        rec.interimResults = true;
        rec.continuous = false;

        rec.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i += 1) {
            combined += event.results[i][0]?.transcript || '';
          }
          setTranscript(combined.trim());
        };

        rec.onerror = (event) => {
          setIsListening(false);
          if (event.error === 'not-allowed') {
            setVoiceError('Microphone permission denied. Please allow mic access or type/edit your command.');
          } else {
            setVoiceError(`Speech recognition error (${event.error}). You can edit the text manually.`);
          }
        };

        rec.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = rec;
        rec.start();
        setIsListening(true);
        return true;
      } catch {
        setIsListening(false);
        setVoiceError('Unable to start browser speech recognition.');
        return false;
      }
    },
    [RecognitionCtor]
  );

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const speakText = useCallback(
    (text: string, lang: 'hi-IN' | 'en-IN' = 'en-IN') => {
      if (!ttsSupported) return false;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = 1;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        setIsSpeaking(false);
        return false;
      }
    },
    [ttsSupported]
  );

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [ttsSupported]);

  return {
    speechSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    transcript,
    setTranscript,
    voiceError,
    setVoiceError,
    startListening,
    stopListening,
    speakText,
    stopSpeaking,
  };
}
