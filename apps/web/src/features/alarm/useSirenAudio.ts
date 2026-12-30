"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSirenAudio(shouldPlay: boolean) {
  const [enabled, setEnabled] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const sweepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const testTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopTone = useCallback(() => {
    if (sweepTimerRef.current) {
      clearInterval(sweepTimerRef.current);
      sweepTimerRef.current = null;
    }
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch {
        // Oscillator sudah berhenti.
      }
      oscRef.current = null;
    }
    if (gainRef.current) {
      try {
        gainRef.current.disconnect();
      } catch {
        // Node sudah terputus.
      }
      gainRef.current = null;
    }
  }, []);

  const startTone = useCallback(() => {
    if (typeof window === "undefined") return;
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext;
      if (!Ctx) return;
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    if (oscRef.current) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = 720;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    let high = false;
    sweepTimerRef.current = setInterval(() => {
      high = !high;
      osc.frequency.setTargetAtTime(high ? 1120 : 720, ctx.currentTime, 0.05);
    }, 350);

    oscRef.current = osc;
    gainRef.current = gain;
  }, []);

  const toggleEnabled = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (!next && !isTesting) {
        stopTone();
      }
      return next;
    });
  }, [isTesting, stopTone]);

  const playTest = useCallback(() => {
    if (testTimerRef.current) {
      clearTimeout(testTimerRef.current);
    }
    setIsTesting(true);
    startTone();
    testTimerRef.current = setTimeout(() => {
      setIsTesting(false);
      testTimerRef.current = null;
      if (!(enabled && shouldPlay)) {
        stopTone();
      }
    }, 1500);
  }, [enabled, shouldPlay, startTone, stopTone]);

  useEffect(() => {
    if (isTesting) return;
    if (enabled && shouldPlay) {
      startTone();
    } else {
      stopTone();
    }
  }, [enabled, shouldPlay, isTesting, startTone, stopTone]);

  useEffect(() => {
    return () => {
      if (testTimerRef.current) {
        clearTimeout(testTimerRef.current);
      }
      stopTone();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [stopTone]);

  return { enabled, isTesting, toggleEnabled, playTest };
}
