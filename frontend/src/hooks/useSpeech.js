import { useCallback, useEffect, useRef, useState } from "react";

const SR =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

export default function useSpeech(onText) {
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const onTextRef = useRef(onText);
  const [listening, setListening] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    onTextRef.current = onText;
  });

  const stopTimer = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const start = useCallback(() => {
    if (!SR || recRef.current) return;
    setError("");

    const rec = new SR();
    rec.lang = "en-IN";
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          const t = e.results[i][0].transcript.trim();
          if (t) onTextRef.current(t);
        }
      }
    };

    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(
        e.error === "not-allowed"
          ? "Microphone access is blocked. Allow it from the lock icon in the address bar."
          : `Voice error: ${e.error}`
      );
    };

    rec.onend = () => {
      stopTimer();
      recRef.current = null;
      setListening(false);
    };

    rec.start();
    recRef.current = rec;
    setListening(true);
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }, []);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    recRef.current?.abort();
    setSeconds(0);
    setError("");
  }, []);

  useEffect(
    () => () => {
      recRef.current?.abort();
      clearInterval(timerRef.current);
    },
    []
  );

  return { supported: !!SR, listening, seconds, error, start, stop, reset };
}