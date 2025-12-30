function splitSentences(text) {
    const cleaned = (text || '').replace(/\s+/g, ' ').trim();
    if (!cleaned) return [];

    // Simple heuristic sentence split.
    // Avoid lookbehind (not supported in some environments / bundlers).
    const matches = cleaned.match(/[^.!?]+[.!?]?/g);
    const parts = (matches || [])
        .map((s) => s.trim())
        .filter(Boolean);

    return parts.length ? parts : [cleaned];
}

function takeFirstMeaningfulSentence(sentences) {
    for (const s of sentences) {
        const trimmed = s.trim();
        if (trimmed.length >= 6) return trimmed;
    }
    return sentences[0] || '';
}

function takeLastMeaningfulSentence(sentences) {
    for (let i = sentences.length - 1; i >= 0; i--) {
        const trimmed = sentences[i].trim();
        if (trimmed.length >= 6) return trimmed;
    }
    return sentences[sentences.length - 1] || '';
}

function detectHedges(text) {
    const t = (text || '').toLowerCase();
    const patterns = [
        /\bi think\b/g,
        /\bmaybe\b/g,
        /\bsort of\b/g,
        /\bkind of\b/g,
        /\bprobably\b/g,
        /\bi guess\b/g,
    ];
    let count = 0;
    for (const p of patterns) {
        const m = t.match(p);
        if (m) count += m.length;
    }
    return count;
}

function detectFillers(text) {
    const t = (text || '').toLowerCase();
    const patterns = [/\bum\b/g, /\buh\b/g, /\blike\b/g, /\byou know\b/g];
    let count = 0;
    for (const p of patterns) {
        const m = t.match(p);
        if (m) count += m.length;
    }
    return count;
}

export function analyzeTranscript({ transcript, prompt }) {
    const sentences = splitSentences(transcript);
    const opener = takeFirstMeaningfulSentence(sentences);
    const ending = takeLastMeaningfulSentence(sentences);

    const hedgeCount = detectHedges(transcript);
    const fillerCount = detectFillers(transcript);

    const suggestions = [];

    // Opener
    if (!opener) {
        suggestions.push({
            title: 'Opener',
            note: 'No transcript captured. If you blank, use a recovery phrase to start momentum.',
            template: '"The core point is..."',
        });
    } else {
        suggestions.push({
            title: 'Opener',
            note: 'Aim for a one-sentence thesis up front.',
            yourLine: opener,
            template: '"My claim is X, because Y."',
        });
    }

    // Framing
    const familyId = prompt?.family?.id;
    if (familyId === 'structure-first') {
        suggestions.push({
            title: 'Framing',
            note: 'Say your structure explicitly, then fill it in.',
            template: '"I\'ll answer in three parts: (1) … (2) … (3) …"',
        });
    } else if (familyId === 'frame-recovery') {
        suggestions.push({
            title: 'Framing',
            note: 'Start by repairing the question in a single sentence.',
            template: '"That question mixes X and Y; I\'ll answer X first."',
        });
    } else if (familyId === 'forced-verbalization') {
        suggestions.push({
            title: 'Framing',
            note: 'Success is continuity, not insight. Keep words flowing.',
            template: '"I see…, I notice…, Another thing is…, Also…"',
        });
    } else {
        suggestions.push({
            title: 'Framing',
            note: 'Compress to: thesis → 2 reasons → close.',
            template: '"Thesis. Reason 1. Reason 2. So…"',
        });
    }

    // Ending
    if (ending) {
        suggestions.push({
            title: 'Ending',
            note: 'End with a summary sentence that closes the loop.',
            yourLine: ending,
            template: '"So the takeaway is X."',
        });
    } else {
        suggestions.push({
            title: 'Ending',
            note: 'Practice closing early: one sentence that summarizes your thesis.',
            template: '"So the takeaway is X."',
        });
    }

    // Language hygiene
    if (hedgeCount > 0) {
        suggestions.push({
            title: 'Hedges',
            note: `Detected ${hedgeCount} hedge phrase(s). Try replacing them with direct claims.`,
            template: 'Replace "I think" → "The point is"',
        });
    }

    if (fillerCount > 3) {
        suggestions.push({
            title: 'Fillers',
            note: `Detected ~${fillerCount} filler(s). When you feel a filler coming, pause for one breath then continue.`,
            template: 'Breath → next sentence',
        });
    }

    // Objective-ish signals
    const stats = {
        sentenceCount: sentences.length,
        wordCount: (transcript || '').trim() ? transcript.trim().split(/\s+/).length : 0,
        hedgeCount,
        fillerCount,
    };

    return { opener, ending, stats, suggestions };
}

export async function generateSuggestionsFromGemini({ transcript, prompt, apiKey }) {
    if (!apiKey) return null;
    if (!transcript?.trim()) return null;

    const family = prompt?.family?.name || 'Unknown';
    const difficulty = prompt?.difficulty || 1;
    const instruction = prompt?.instruction || '';

    const systemPrompt = `You are an editor for a private cognitive training app.

TASK: Based on the transcript of a short spoken response, produce factual, actionable rewrites.

Constraints:
- No praise, no motivation, no emotional language.
- Output must be concise.
- Provide: (1) better opener (one sentence), (2) better framing (2-3 sentences), (3) better ending (one sentence), (4) 3 bullet suggestions.
- Keep wording simple.

Context:
Family: ${family}
Difficulty: ${difficulty}/4
Prompt: ${instruction}

Transcript:
${transcript}

Return JSON ONLY in this schema:
{"opener":"...","framing":"...","ending":"...","suggestions":["...","...","..."]}`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: systemPrompt }] }],
                generationConfig: { temperature: 0.4, maxOutputTokens: 350 },
            }),
        });

        if (!response.ok) return null;

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) return null;

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) return null;

        return JSON.parse(jsonMatch[0]);
    } catch {
        return null;
    }
}
