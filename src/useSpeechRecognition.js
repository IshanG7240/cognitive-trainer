import { useCallback, useEffect, useRef, useState } from 'react';

function getSpeechRecognitionCtor() {
    const w = typeof window !== 'undefined' ? window : undefined;
    return w?.SpeechRecognition || w?.webkitSpeechRecognition;
}

export function useSpeechRecognition({ lang = 'en-US' } = {}) {
    const recognitionRef = useRef(null);
    const [isSupported, setIsSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [error, setError] = useState(null);

    useEffect(() => {
        const Ctor = getSpeechRecognitionCtor();
        setIsSupported(Boolean(Ctor));

        if (!Ctor) return;

        const recognition = new Ctor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = lang;

        recognition.onstart = () => {
            setIsListening(true);
            setError(null);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.onerror = (e) => {
            // Common: not-allowed, service-not-allowed, no-speech
            setError(e?.error || 'speech-recognition-error');
            setIsListening(false);
        };

        recognition.onresult = (event) => {
            let nextFinal = '';
            let nextInterim = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const res = event.results[i];
                const text = res[0]?.transcript || '';
                if (res.isFinal) nextFinal += text;
                else nextInterim += text;
            }

            // Keep transcript readable; don't store interim separately for now.
            if (nextFinal) {
                setTranscript((prev) => (prev + ' ' + nextFinal).replace(/\s+/g, ' ').trim());
            }
        };

        recognitionRef.current = recognition;

        return () => {
            try {
                recognition.stop();
            } catch {
                // ignore
            }
            recognitionRef.current = null;
        };
    }, [lang]);

    const reset = useCallback(() => {
        setTranscript('');
        setError(null);
    }, []);

    const start = useCallback(() => {
        const recognition = recognitionRef.current;
        if (!recognition) return;

        try {
            // Calling start while already started throws in some browsers.
            recognition.start();
        } catch {
            // ignore
        }
    }, []);

    const stop = useCallback(() => {
        const recognition = recognitionRef.current;
        if (!recognition) return;

        try {
            recognition.stop();
        } catch {
            // ignore
        }
    }, []);

    return {
        isSupported,
        isListening,
        transcript,
        error,
        start,
        stop,
        reset,
    };
}
