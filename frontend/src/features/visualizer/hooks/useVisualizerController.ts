import { useCallback, useEffect, useState } from "react";
import type { VideoScene } from "@/features/visualizer/engine/videoSceneExpander";
import type { ExecutionTrace, PlaybackSpeed } from "@/types/visualizer";

const BASE_STEP_DURATION_MS = 1750;

export interface VisualizerController {
  currentStepIndex: number;
  currentStep: ExecutionTrace["steps"][number];
  currentScene: VideoScene | null;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  voiceNarration: boolean;
  showSubtitles: boolean;
  isFirstStep: boolean;
  isLastStep: boolean;
  play: () => void;
  pause: () => void;
  nextStep: () => void;
  prevStep: () => void;
  replay: () => void;
  goToStep: (index: number) => void;
  setSpeed: (speed: PlaybackSpeed) => void;
  toggleVoiceNarration: () => void;
  toggleSubtitles: () => void;
}

function stopSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function useVisualizerController(
  trace: ExecutionTrace,
  scenes?: VideoScene[],
): VisualizerController {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [voiceNarration, setVoiceNarration] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);

  const totalSteps =
    scenes && scenes.length > 0 ? scenes.length : trace.steps.length;

  useEffect(() => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    stopSpeech();
  }, [trace.traceId]);

  const clampedIndex = Math.max(0, Math.min(totalSteps - 1, currentStepIndex));
  const currentScene =
    scenes && scenes.length > 0 ? scenes[clampedIndex] : null;
  const currentStep = currentScene
    ? currentScene.sourceStep
    : trace.steps[clampedIndex];

  useEffect(() => {
    if (
      !voiceNarration ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !currentStep
    ) {
      return undefined;
    }
    window.speechSynthesis.cancel();
    const spokenText = currentScene
      ? currentScene.subtitle
      : `${currentStep.title}. ${currentStep.explanation}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.rate = Math.min(1.6, Math.max(0.75, speed));
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [voiceNarration, clampedIndex, currentScene, currentStep, speed]);

  useEffect(() => {
    if (!isPlaying) {
      return undefined;
    }
    if (clampedIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return undefined;
    }

    const delay = Math.round(BASE_STEP_DURATION_MS / speed);
    const timerId = window.setTimeout(() => {
      setCurrentStepIndex((prev) => {
        const next = prev + 1;
        if (next >= totalSteps - 1) {
          setIsPlaying(false);
          return totalSteps - 1;
        }
        return next;
      });
    }, delay);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isPlaying, clampedIndex, totalSteps, speed]);

  const play = useCallback(() => {
    setCurrentStepIndex((prev) => (prev >= totalSteps - 1 ? 0 : prev));
    setIsPlaying(true);
  }, [totalSteps]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    stopSpeech();
  }, []);

  const nextStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const replay = useCallback(() => {
    setCurrentStepIndex(0);
    setIsPlaying(true);
  }, []);

  const goToStep = useCallback(
    (index: number) => {
      setIsPlaying(false);
      setCurrentStepIndex(Math.max(0, Math.min(totalSteps - 1, index)));
    },
    [totalSteps],
  );

  const toggleVoiceNarration = useCallback(() => {
    setVoiceNarration((prev) => {
      if (prev) stopSpeech();
      return !prev;
    });
  }, []);

  const toggleSubtitles = useCallback(() => {
    setShowSubtitles((prev) => !prev);
  }, []);

  return {
    currentStepIndex: clampedIndex,
    currentStep,
    currentScene,
    totalSteps,
    isPlaying,
    speed,
    voiceNarration,
    showSubtitles,
    isFirstStep: clampedIndex === 0,
    isLastStep: clampedIndex >= totalSteps - 1,
    play,
    pause,
    nextStep,
    prevStep,
    replay,
    goToStep,
    setSpeed,
    toggleVoiceNarration,
    toggleSubtitles,
  };
}
