import { useState, useCallback, useEffect, useRef } from 'react';
import { generatePrompt, generateFromGemini, getFamilies, getDifficultyInfo, RECOVERY_PROTOCOL } from './prompts';
import { useTimer } from './useTimer';
import { useRecorder } from './useRecorder';
import { useSpeechRecognition } from './useSpeechRecognition';
import Reflection from './Reflection';

const PREP_TIME = 10;

// Simple localStorage for settings
function useSettings() {
    const [settings, setSettings] = useState(() => {
        try {
            const saved = localStorage.getItem('ct-settings');
            return saved ? JSON.parse(saved) : { geminiKey: '', lastFamily: null, lastDifficulty: 1 };
        } catch {
            return { geminiKey: '', lastFamily: null, lastDifficulty: 1 };
        }
    });

    const updateSettings = useCallback((updates) => {
        setSettings(prev => {
            const next = { ...prev, ...updates };
            localStorage.setItem('ct-settings', JSON.stringify(next));
            return next;
        });
    }, []);

    return [settings, updateSettings];
}

function Timer({ phase, timeLeft, totalTime }) {
    const pct = phase === 'speaking' ? (timeLeft / totalTime) * 100 : 100;
    const isLow = timeLeft <= 10 && phase === 'speaking';

    return (
        <div className="text-center">
            <div className={`text-6xl font-mono font-bold ${isLow ? 'text-red-500' : 'text-white'}`}>
                {timeLeft}
            </div>
            <div className="text-neutral-500 text-sm uppercase tracking-wide mt-2">
                {phase === 'prep' && 'Prep'}
                {phase === 'speaking' && 'Speak'}
                {phase === 'done' && 'Done'}
            </div>
            {phase === 'speaking' && (
                <div className="mt-4 h-1 bg-neutral-800 rounded-full overflow-hidden max-w-xs mx-auto">
                    <div
                        className={`h-full transition-all duration-100 ${isLow ? 'bg-red-500' : 'bg-white'}`}
                        style={{ width: `${pct}%` }}
                    />
                </div>
            )}
        </div>
    );
}

function RecoveryReminder() {
    return (
        <div className="mt-6 p-3 bg-neutral-900/50 rounded border border-neutral-800 text-center">
            <p className="text-neutral-500 text-xs mb-2">{RECOVERY_PROTOCOL.instruction}</p>
            <div className="flex flex-wrap gap-2 justify-center">
                {RECOVERY_PROTOCOL.phrases.map((phrase, i) => (
                    <span key={i} className="text-xs text-neutral-400 bg-neutral-800 px-2 py-1 rounded">
                        {phrase}
                    </span>
                ))}
            </div>
        </div>
    );
}

function FamilySelector({ onSelect, settings, updateSettings }) {
    const families = getFamilies();
    const [selectedFamily, setSelectedFamily] = useState(settings.lastFamily || families[0].id);
    const [selectedDifficulty, setSelectedDifficulty] = useState(settings.lastDifficulty || 1);
    const [showSettings, setShowSettings] = useState(false);
    const [apiKey, setApiKey] = useState(settings.geminiKey || '');

    const difficultyInfo = getDifficultyInfo(selectedFamily);

    const handleStart = (useGemini = false) => {
        updateSettings({ lastFamily: selectedFamily, lastDifficulty: selectedDifficulty, geminiKey: apiKey });
        onSelect(selectedFamily, selectedDifficulty, useGemini ? apiKey : null);
    };

    const handleRandom = () => {
        const randomFamily = families[Math.floor(Math.random() * families.length)]?.id || families[0].id;
        const randomDifficulty = 1 + Math.floor(Math.random() * 4);
        setSelectedFamily(randomFamily);
        setSelectedDifficulty(randomDifficulty);
        updateSettings({ lastFamily: randomFamily, lastDifficulty: randomDifficulty, geminiKey: apiKey });
        onSelect(randomFamily, randomDifficulty, null);
    };

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h1 className="text-2xl font-medium text-neutral-300 mb-1 text-center">Cognitive Trainer</h1>
            <p className="text-neutral-600 text-sm mb-8 text-center">One bottleneck at a time</p>

            {/* Family Selection */}
            <div className="mb-6">
                <p className="text-neutral-500 text-xs uppercase tracking-wide mb-3">Training Type</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {families.map(f => (
                        <button
                            key={f.id}
                            onClick={() => { setSelectedFamily(f.id); setSelectedDifficulty(1); }}
                            className={`p-3 rounded text-left transition-colors border ${selectedFamily === f.id
                                ? 'bg-neutral-800 border-neutral-600 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                }`}
                        >
                            <span className="text-sm font-medium block">{f.shortName}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Selected Family Info */}
            {selectedFamily && (
                <div className="mb-6 p-4 bg-neutral-900 rounded border border-neutral-800">
                    <p className="text-neutral-200 font-medium mb-1">
                        {families.find(f => f.id === selectedFamily)?.name}
                    </p>
                    <p className="text-neutral-500 text-sm mb-2">
                        {families.find(f => f.id === selectedFamily)?.goal}
                    </p>
                    <p className="text-neutral-600 text-xs">
                        Failure signal: {families.find(f => f.id === selectedFamily)?.failureSignal}
                    </p>
                </div>
            )}

            {/* Difficulty Selection */}
            <div className="mb-8">
                <p className="text-neutral-500 text-xs uppercase tracking-wide mb-3">Difficulty</p>
                <div className="flex gap-2 flex-wrap">
                    {difficultyInfo.map(d => (
                        <button
                            key={d.level}
                            onClick={() => setSelectedDifficulty(d.level)}
                            className={`px-4 py-2 rounded text-sm transition-colors border ${selectedDifficulty === d.level
                                ? 'bg-neutral-700 border-neutral-500 text-white'
                                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                                }`}
                        >
                            <span className="font-medium">L{d.level}</span>
                            <span className="text-neutral-500 ml-2">{d.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Start Buttons */}
            <div className="flex gap-3 justify-center mb-6">
                <button
                    onClick={() => handleStart(false)}
                    className="px-8 py-3 bg-white text-black font-medium rounded hover:bg-neutral-200 transition-colors"
                >
                    Start
                </button>
                <button
                    onClick={handleRandom}
                    className="px-6 py-3 bg-neutral-900 text-neutral-200 font-medium rounded hover:bg-neutral-800 transition-colors border border-neutral-800"
                >
                    Random
                </button>
                {apiKey && (
                    <button
                        onClick={() => handleStart(true)}
                        className="px-6 py-3 bg-neutral-800 text-neutral-200 font-medium rounded hover:bg-neutral-700 transition-colors border border-neutral-700"
                    >
                        Start (AI Prompt)
                    </button>
                )}
            </div>

            {/* Settings Toggle */}
            <div className="text-center">
                <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="text-neutral-600 text-xs hover:text-neutral-400 transition-colors"
                >
                    {showSettings ? 'Hide settings' : 'Settings'}
                </button>
            </div>

            {showSettings && (
                <div className="mt-4 p-4 bg-neutral-900 rounded border border-neutral-800">
                    <p className="text-neutral-500 text-xs uppercase tracking-wide mb-2">Gemini API Key (optional)</p>
                    <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="AIza..."
                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-neutral-200 text-sm focus:outline-none focus:border-neutral-600"
                    />
                    <p className="text-neutral-600 text-xs mt-2">For fresh AI-generated prompts. Stored locally only.</p>
                </div>
            )}

            {/* Quick Reference */}
            <div className="mt-8 text-center">
                <p className="text-neutral-700 text-xs leading-relaxed">
                    {PREP_TIME}s prep → speak → reflect<br />
                    If you blank: {RECOVERY_PROTOCOL.rule}
                </p>
            </div>
        </div>
    );
}

export default function App() {
    const [screen, setScreen] = useState('select'); // select, active, reflection
    const [prompt, setPrompt] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [settings, updateSettings] = useSettings();
    const [aborted, setAborted] = useState(false);
    const audioRef = useRef(null);

    const speech = useSpeechRecognition({ lang: 'en-US' });

    const {
        isRecording,
        audioURL,
        error: recError,
        startRecording,
        stopRecording,
        cancelRecording,
        clearRecording,
    } = useRecorder();

    const handlePhaseChange = useCallback((phase) => {
        if (phase === 'speaking') {
            startRecording();
        } else if (phase === 'done') {
            stopRecording();
        }
    }, [startRecording, stopRecording]);

    const { phase, timeLeft, start, reset } = useTimer(
        PREP_TIME,
        prompt?.time || 60,
        handlePhaseChange
    );

    const startSession = useCallback(async (familyId, difficulty, apiKey) => {
        clearRecording();
        setAborted(false);

        // Reset and start speech recognition from the user gesture.
        // (Starting later can fail in some browsers without a direct gesture.)
        speech.reset();
        speech.start();

        let newPrompt = null;

        // Try Gemini first if API key provided
        if (apiKey) {
            newPrompt = await generateFromGemini(familyId, difficulty, apiKey);
        }

        // Fallback to local prompts
        if (!newPrompt) {
            newPrompt = generatePrompt(familyId, difficulty);
        }

        setPrompt(newPrompt);
        setScreen('active');
        setTimeout(() => start(), 100);
    }, [start, clearRecording, speech]);

    const quitMidSpeech = useCallback(() => {
        // Stop recording but go to reflection (i'm loser = end screen)
        stopRecording();
        speech.stop();
        setAborted(true);
        reset();
        // Go to reflection after brief delay
        setTimeout(() => setScreen('reflection'), 300);
    }, [stopRecording, reset, speech]);

    const handleReflectionComplete = useCallback((data) => {
        setSessions(prev => [...prev, { ...data, audioURL, aborted }]);
        setScreen('select');
        reset();
        setPrompt(null);
    }, [audioURL, aborted, reset]);

    const skipReflection = useCallback(() => {
        setScreen('select');
        reset();
        setPrompt(null);
    }, [reset]);

    // Move to reflection when done
    useEffect(() => {
        if (phase === 'done' && screen === 'active') {
            speech.stop();
            setTimeout(() => setScreen('reflection'), 500);
        }
    }, [phase, screen, speech]);

    // Stop speech recognition when leaving active screen
    useEffect(() => {
        if (screen !== 'active') {
            speech.stop();
        }
    }, [screen, speech]);

    // Ensure playback is normal speed
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.defaultPlaybackRate = 1;
            audioRef.current.playbackRate = 1;
        }
    }, [audioURL]);

    // Family/difficulty selection
    if (screen === 'select') {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center py-8">
                <FamilySelector
                    onSelect={startSession}
                    settings={settings}
                    updateSettings={updateSettings}
                />
                {sessions.length > 0 && (
                    <p className="text-neutral-600 text-sm mt-4">
                        {sessions.length} session{sessions.length !== 1 ? 's' : ''} today
                    </p>
                )}
            </div>
        );
    }

    // Active session
    if (screen === 'active' && prompt) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8">
                <div className="max-w-2xl w-full">
                    {/* Timer */}
                    <div className="mb-8 text-center">
                        <Timer
                            phase={phase}
                            timeLeft={timeLeft}
                            totalTime={phase === 'prep' ? PREP_TIME : (prompt?.time || 60)}
                        />
                        {phase === 'speaking' && isRecording && (
                            <div className="mt-4 flex items-center justify-center gap-2 text-red-500">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                <span className="text-sm">Recording</span>
                            </div>
                        )}
                    </div>

                    {/* Prompt Display */}
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="text-xs uppercase tracking-wide px-2 py-1 rounded bg-neutral-800 text-neutral-400">
                                {prompt.family.shortName}
                            </span>
                            <span className="text-xs text-neutral-600">
                                L{prompt.difficulty} • {prompt.levelLabel}
                            </span>
                        </div>

                        <p className="text-neutral-50 text-xl leading-relaxed">
                            {prompt.instruction}
                        </p>

                        {prompt.failureSignal && phase === 'prep' && (
                            <p className="mt-4 text-neutral-600 text-sm">
                                <span className="text-neutral-500">Failure signal:</span> {prompt.failureSignal}
                            </p>
                        )}
                    </div>

                    {/* Recovery reminder during speaking */}
                    {phase === 'speaking' && <RecoveryReminder />}

                    {/* Quit button during speaking */}
                    {phase === 'speaking' && (
                        <div className="mt-8 text-center">
                            <button
                                onClick={quitMidSpeech}
                                className="px-4 py-2 rounded text-sm bg-neutral-900 text-neutral-600 hover:text-neutral-400 hover:bg-neutral-800 transition-colors border border-neutral-800"
                            >
                                i'm loser
                            </button>
                        </div>
                    )}
                </div>

                {recError && (
                    <p className="mt-4 text-red-500 text-sm">{recError}</p>
                )}
            </div>
        );
    }

    // Reflection
    if (screen === 'reflection') {
        return (
            <div className="min-h-screen py-12">
                {aborted && (
                    <div className="max-w-2xl mx-auto px-6 mb-6">
                        <div className="p-3 bg-neutral-900 rounded border border-neutral-800 text-center">
                            <p className="text-neutral-500 text-sm">Session aborted. Reflect anyway — that's where learning happens.</p>
                        </div>
                    </div>
                )}

                {audioURL && !aborted && (
                    <div className="max-w-2xl mx-auto px-6 mb-6">
                        <p className="text-neutral-500 text-sm mb-2">Your recording:</p>
                        <audio ref={audioRef} controls src={audioURL} className="w-full" preload="metadata" />
                    </div>
                )}

                <Reflection
                    prompt={prompt}
                    onComplete={handleReflectionComplete}
                    onSkip={skipReflection}
                    aborted={aborted}
                    transcript={speech.transcript}
                    speechSupported={speech.isSupported}
                    speechError={speech.error}
                    apiKey={settings.geminiKey}
                />
            </div>
        );
    }

    return null;
}
