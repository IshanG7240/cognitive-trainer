import { useEffect, useMemo, useState } from 'react';
import { analyzeTranscript, generateSuggestionsFromGemini } from './analysis';

// Factual-only reflection questions - no emotional rating
// Questions adapt based on prompt family
function getQuestions(prompt, aborted) {
    const base = [
        { id: 'clearStart', question: 'Did I have a clear first sentence?', type: 'yesno' },
    ];

    // Family-specific questions
    const familyId = prompt?.family?.id;

    if (familyId === 'forced-verbalization') {
        base.push({ id: 'silence', question: 'Did I go silent at any point?', type: 'yesno' });
    } else if (familyId === 'structure-first') {
        base.push({ id: 'structure', question: 'Did I state structure before content?', type: 'yesno' });
        base.push({ id: 'maintained', question: 'Did I follow the structure I stated?', type: 'yesno' });
    } else if (familyId === 'constraint-heavy') {
        base.push({ id: 'constraint', question: 'Did I violate the constraint?', type: 'yesno' });
    } else if (familyId === 'frame-recovery') {
        base.push({ id: 'reframed', question: 'Did I reframe the question before answering?', type: 'yesno' });
    } else if (familyId === 'perspective-switch') {
        base.push({ id: 'perspective', question: 'Did I stay in the assigned perspective?', type: 'yesno' });
    } else {
        base.push({ id: 'structure', question: 'Did I maintain a structure?', type: 'yesno' });
    }

    base.push({ id: 'ramble', question: 'Where did I ramble or lose focus?', type: 'text', placeholder: 'Specific moment, or "nowhere"' });
    base.push({ id: 'coreIdea', question: 'What was the core idea I should have said?', type: 'text', placeholder: 'One sentence' });

    if (aborted) {
        base.push({ id: 'whyQuit', question: 'Why did I quit?', type: 'text', placeholder: 'Factual: blank, panic, gave up, etc.' });
    }

    return base;
}

function Card({ title, subtitle, children }) {
    return (
        <div className="mb-3 break-inside-avoid rounded border border-neutral-800 bg-neutral-900">
            <div className="px-4 py-3 border-b border-neutral-800">
                <p className="text-neutral-200 font-medium">{title}</p>
                {subtitle && <p className="text-neutral-600 text-xs mt-0.5">{subtitle}</p>}
            </div>
            <div className="px-4 py-4">{children}</div>
        </div>
    );
}

export default function Reflection({
    prompt,
    onComplete,
    onSkip,
    aborted = false,
    transcript = '',
    speechSupported = false,
    speechError = null,
    apiKey = '',
}) {
    const questions = getQuestions(prompt, aborted);
    const [transcriptText, setTranscriptText] = useState(transcript || '');
    const [aiRewrite, setAiRewrite] = useState(null);
    const [aiBusy, setAiBusy] = useState(false);
    const [aiError, setAiError] = useState(null);

    useEffect(() => {
        setTranscriptText(transcript || '');
    }, [transcript]);

    const analysis = useMemo(() => {
        return analyzeTranscript({ transcript: transcriptText, prompt });
    }, [transcriptText, prompt]);
    const [answers, setAnswers] = useState(() => {
        const init = {};
        questions.forEach(q => {
            init[q.id] = q.type === 'yesno' ? null : '';
        });
        return init;
    });

    const handleYesNo = (id, value) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const handleText = (id, value) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = () => {
        onComplete({
            timestamp: Date.now(),
            prompt,
            reflection: answers,
            transcript: transcriptText,
            analysis,
            aiRewrite,
        });
    };

    const yesNoQuestions = questions.filter(q => q.type === 'yesno');
    const isComplete = yesNoQuestions.every(q => answers[q.id] !== null);

    return (
        <div className="max-w-5xl mx-auto p-4">
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="min-w-0">
                    <h2 className="text-lg font-medium text-neutral-200">Reflection</h2>
                    <p className="text-neutral-600 text-xs">Factual only. No rating. No emotion.</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleSubmit}
                        disabled={!isComplete}
                        className={`px-4 py-2 rounded text-sm font-medium transition-colors ${isComplete
                            ? 'bg-white text-black hover:bg-neutral-200'
                            : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                            }`}
                    >
                        Complete
                    </button>
                    <button
                        onClick={onSkip}
                        className="px-4 py-2 rounded text-sm font-medium text-neutral-500 hover:text-neutral-300 transition-colors"
                    >
                        Skip
                    </button>
                </div>
            </div>

            <div className="mb-3 break-inside-avoid rounded border border-neutral-800 bg-neutral-900">
                <div className="px-4 py-3">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-600 text-xs">
                        <span>Words: {analysis.stats.wordCount}</span>
                        <span>Sentences: {analysis.stats.sentenceCount}</span>
                        <span>Hedges: {analysis.stats.hedgeCount}</span>
                        <span>Fillers~: {analysis.stats.fillerCount}</span>
                    </div>
                </div>
            </div>

            <div className="columns-1 md:columns-2 gap-3">
                <Card
                    title="Quick checks"
                    subtitle="Answer the yes/no first. Text can be short."
                >
                    <div className="flex items-center justify-between gap-3 mb-3">
                        <p className="text-neutral-600 text-xs">Status: {isComplete ? 'ready' : 'incomplete'}</p>
                    </div>
                    <div className="space-y-3">
                        {questions.map((q) => (
                            <div key={q.id} className="py-2 border-t border-neutral-800 first:border-t-0">
                                <p className="text-neutral-200 text-sm mb-2">{q.question}</p>
                                {q.type === 'yesno' ? (
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleYesNo(q.id, true)}
                                            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${answers[q.id] === true
                                                ? 'bg-neutral-700 text-white'
                                                : 'bg-neutral-950 text-neutral-400 hover:bg-neutral-800 border border-neutral-800'
                                                }`}
                                        >
                                            Yes
                                        </button>
                                        <button
                                            onClick={() => handleYesNo(q.id, false)}
                                            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${answers[q.id] === false
                                                ? 'bg-neutral-700 text-white'
                                                : 'bg-neutral-950 text-neutral-400 hover:bg-neutral-800 border border-neutral-800'
                                                }`}
                                        >
                                            No
                                        </button>
                                    </div>
                                ) : (
                                    <textarea
                                        value={answers[q.id]}
                                        onChange={(e) => handleText(q.id, e.target.value)}
                                        placeholder={q.placeholder}
                                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-neutral-600 resize-none"
                                        rows={2}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </Card>

                <Card
                    title="Suggestions"
                    subtitle="Concrete opener / framing / ending templates"
                >
                    <div className="space-y-2">
                        {analysis.suggestions.map((s, idx) => (
                            <div key={idx} className="p-3 rounded border border-neutral-800 bg-neutral-950">
                                <p className="text-neutral-200 text-sm font-medium">{s.title}</p>
                                {s.note && <p className="text-neutral-500 text-xs mt-1">{s.note}</p>}
                                {s.yourLine && (
                                    <p className="text-neutral-400 text-sm mt-2">
                                        <span className="text-neutral-600">Your line:</span> {s.yourLine}
                                    </p>
                                )}
                                {s.template && (
                                    <p className="text-neutral-300 text-sm mt-2">
                                        <span className="text-neutral-600">Template:</span> {s.template}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </Card>

                <Card
                    title="AI rewrite"
                    subtitle={apiKey ? 'Optional: uses Gemini. Requires transcript.' : 'Set API key to enable.'}
                >
                    {apiKey && (
                        <div className="mb-3">
                            <button
                                disabled={aiBusy || !transcriptText.trim()}
                                onClick={async () => {
                                    setAiBusy(true);
                                    setAiError(null);
                                    setAiRewrite(null);
                                    try {
                                        const res = await generateSuggestionsFromGemini({
                                            transcript: transcriptText,
                                            prompt,
                                            apiKey,
                                        });
                                        if (!res) throw new Error('No AI result');
                                        setAiRewrite(res);
                                    } catch {
                                        setAiError('AI rewrite failed (using local suggestions only).');
                                    } finally {
                                        setAiBusy(false);
                                    }
                                }}
                                className={`w-full px-4 py-2 rounded text-sm font-medium transition-colors border ${aiBusy || !transcriptText.trim()
                                    ? 'bg-neutral-950 text-neutral-600 border-neutral-800 cursor-not-allowed'
                                    : 'bg-neutral-800 text-neutral-200 border-neutral-700 hover:bg-neutral-700'
                                    }`}
                            >
                                {aiBusy ? 'Generating…' : 'Generate rewrite (opener / framing / ending)'}
                            </button>
                            {aiError && <p className="mt-2 text-red-500 text-sm">{aiError}</p>}
                        </div>
                    )}

                    {aiRewrite ? (
                        <div className="space-y-2 text-sm">
                            <p className="text-neutral-300"><span className="text-neutral-600">Opener:</span> {aiRewrite.opener}</p>
                            <p className="text-neutral-300"><span className="text-neutral-600">Framing:</span> {aiRewrite.framing}</p>
                            <p className="text-neutral-300"><span className="text-neutral-600">Ending:</span> {aiRewrite.ending}</p>
                            {Array.isArray(aiRewrite.suggestions) && (
                                <div>
                                    <p className="text-neutral-600 text-xs">3 fixes:</p>
                                    <ul className="list-disc list-inside text-neutral-400 text-sm">
                                        {aiRewrite.suggestions.slice(0, 3).map((x, i) => (
                                            <li key={i}>{x}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ) : (
                        <p className="text-neutral-600 text-sm">No AI rewrite generated.</p>
                    )}
                </Card>

                <Card
                    title="Transcript"
                    subtitle={speechSupported ? 'Speech-to-text captured. Edit if needed.' : 'Paste or type manually.'}
                >
                    {!speechSupported && (
                        <p className="text-neutral-600 text-sm mb-2">
                            Speech-to-text is not supported in this browser. Paste a transcript manually.
                        </p>
                    )}
                    {speechError && (
                        <p className="text-red-500 text-sm mb-2">Speech-to-text error: {speechError}</p>
                    )}
                    <textarea
                        value={transcriptText}
                        onChange={(e) => setTranscriptText(e.target.value)}
                        placeholder="What did you say? Paste or type it here."
                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-neutral-600 resize-none"
                        rows={6}
                    />
                    <p className="mt-2 text-neutral-600 text-xs">Tip: rough is fine; this is for structure, not perfection.</p>
                </Card>
            </div>
        </div>
    );
}
