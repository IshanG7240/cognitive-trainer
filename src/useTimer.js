import { useState, useRef, useCallback, useEffect } from 'react';

// Timer states: idle | prep | speaking | done
export function useTimer(prepTime, speakTime, onPhaseChange) {
    const [phase, setPhase] = useState('idle'); // idle, prep, speaking, done
    const [timeLeft, setTimeLeft] = useState(0);
    const intervalRef = useRef(null);
    const startTimeRef = useRef(null);
    const durationRef = useRef(0);

    const clearTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    const tick = useCallback(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const remaining = Math.max(0, durationRef.current - elapsed);
        setTimeLeft(remaining);

        if (remaining === 0) {
            clearTimer();
            setPhase(prev => {
                if (prev === 'prep') {
                    // Move to speaking phase
                    return 'speaking';
                } else if (prev === 'speaking') {
                    return 'done';
                }
                return prev;
            });
        }
    }, [clearTimer]);

    // When phase changes, set up the next phase
    useEffect(() => {
        if (phase === 'prep') {
            startTimeRef.current = Date.now();
            durationRef.current = prepTime;
            setTimeLeft(prepTime);
            intervalRef.current = setInterval(tick, 100);
            onPhaseChange?.('prep');
        } else if (phase === 'speaking') {
            startTimeRef.current = Date.now();
            durationRef.current = speakTime;
            setTimeLeft(speakTime);
            intervalRef.current = setInterval(tick, 100);
            onPhaseChange?.('speaking');
        } else if (phase === 'done') {
            onPhaseChange?.('done');
        }
    }, [phase, prepTime, speakTime, tick, onPhaseChange]);

    const start = useCallback(() => {
        clearTimer();
        setPhase('prep');
    }, [clearTimer]);

    const reset = useCallback(() => {
        clearTimer();
        setPhase('idle');
        setTimeLeft(0);
    }, [clearTimer]);

    // Force end speaking (for manual stop - but discouraged)
    const forceEnd = useCallback(() => {
        clearTimer();
        setPhase('done');
    }, [clearTimer]);

    // Cleanup on unmount
    useEffect(() => {
        return () => clearTimer();
    }, [clearTimer]);

    return {
        phase,
        timeLeft,
        start,
        reset,
        forceEnd,
    };
}
