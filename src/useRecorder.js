import { useState, useRef, useCallback } from 'react';

export function useRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const [audioURL, setAudioURL] = useState(null);
    const [error, setError] = useState(null);

    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const streamRef = useRef(null);
    const discardOnStopRef = useRef(false);

    const pickSupportedMimeType = () => {
        const candidates = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/ogg;codecs=opus',
        ];
        for (const mimeType of candidates) {
            if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported?.(mimeType)) {
                return mimeType;
            }
        }
        return undefined;
    };

    const startRecording = useCallback(async () => {
        try {
            setError(null);
            setAudioURL(null);
            chunksRef.current = [];
            discardOnStopRef.current = false;

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mimeType = pickSupportedMimeType();
            const mediaRecorder = mimeType
                ? new MediaRecorder(stream, { mimeType })
                : new MediaRecorder(stream);

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const shouldDiscard = discardOnStopRef.current;
                discardOnStopRef.current = false;

                if (!shouldDiscard) {
                    const blobType = mediaRecorder.mimeType || 'audio/webm';
                    const blob = new Blob(chunksRef.current, { type: blobType });
                    const url = URL.createObjectURL(blob);
                    setAudioURL(url);
                }

                // Stop all tracks
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach(track => track.stop());
                    streamRef.current = null;
                }
            };

            mediaRecorderRef.current = mediaRecorder;
            // No timeslice: avoids some browsers producing odd duration metadata.
            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            setError('Microphone access denied or not available');
            console.error('Recording error:', err);
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    const cancelRecording = useCallback(() => {
        if (mediaRecorderRef.current && isRecording) {
            discardOnStopRef.current = true;
            chunksRef.current = [];
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, [isRecording]);

    const clearRecording = useCallback(() => {
        if (audioURL) {
            URL.revokeObjectURL(audioURL);
            setAudioURL(null);
        }
    }, [audioURL]);

    return {
        isRecording,
        audioURL,
        error,
        startRecording,
        stopRecording,
        cancelRecording,
        clearRecording,
    };
}
