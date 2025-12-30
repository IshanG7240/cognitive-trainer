// 8 Prompt Families - each attacks ONE cognitive bottleneck
// Difficulty is a vector, not a number

export const PROMPT_FAMILIES = {
    FORCED_VERBALIZATION: {
        id: 'forced-verbalization',
        name: 'Forced Verbalization',
        shortName: 'Anti-Freeze',
        goal: 'Prevent thinking from shutting down when speech starts',
        description: 'No correctness needed. Only continuous verbal output.',
        failureSignal: 'Silence. Not bad ideas.',
        frame: 'Speak continuously for {time} seconds about {topic}. You may repeat ideas but may not stop.',
    },
    THOUGHT_TO_SPEECH: {
        id: 'thought-to-speech',
        name: 'Thought-to-Speech Bridging',
        shortName: 'Think Aloud',
        goal: 'Train conversion of internal thoughts into linear language',
        description: 'Externalize thinking in real time. Verbalize uncertainty, backtracking, partial thoughts.',
        failureSignal: 'Pretending to have a complete answer.',
        frame: 'Explain your thinking as you reason through {topic}, even if the reasoning is incomplete.',
    },
    STRUCTURE_FIRST: {
        id: 'structure-first',
        name: 'Structure-First Speaking',
        shortName: 'Structure First',
        goal: 'Stop idea sprawl and mid-speech collapse',
        description: 'Declare structure verbally BEFORE content.',
        failureSignal: 'Starting content without stating structure.',
        frame: 'Answer: {topic}. First state the structure you\'ll follow. Then speak.',
    },
    CONSTRAINT_HEAVY: {
        id: 'constraint-heavy',
        name: 'Constraint-Heavy Speaking',
        shortName: 'Constrained',
        goal: 'Force prioritization and suppress overthinking',
        description: 'Answer under artificial limitations.',
        failureSignal: 'Violating the constraint.',
        frame: 'Explain {topic} using {constraint}.',
    },
    FRAME_RECOVERY: {
        id: 'frame-recovery',
        name: 'Frame Recovery & Repair',
        shortName: 'Bad Questions',
        goal: 'Handle nonsense or hostile questions without freezing',
        description: 'Questions are intentionally malformed. First sentence must redefine the problem.',
        failureSignal: 'Trying to answer the bad question directly.',
        frame: 'The question is poorly framed: "{topic}" — First repair it, then answer.',
    },
    PERSPECTIVE_SWITCH: {
        id: 'perspective-switch',
        name: 'Perspective Switching',
        shortName: 'Perspectives',
        goal: 'Break rigid internal narration',
        description: 'Answer from different viewpoints.',
        failureSignal: 'Falling back to your default perspective.',
        frame: 'Answer "{topic}" as a {perspective}.',
    },
    EMOTIONAL_LOAD: {
        id: 'emotional-load',
        name: 'Emotional Load Injection',
        shortName: 'Under Pressure',
        goal: 'Train speech under mild emotional disturbance',
        description: 'Simulate internal stressors. No acting, only cognitive framing.',
        failureSignal: 'Ignoring the emotional framing.',
        frame: 'Answer "{topic}" as if {emotionalContext}.',
    },
    MICRO_START: {
        id: 'micro-start',
        name: 'Micro-Start Training',
        shortName: 'First Sentence',
        goal: 'Fix the first 5 seconds where collapse happens',
        description: 'Practice only opening sentences.',
        failureSignal: 'Hesitation before first word.',
        frame: 'Give ONLY the first sentence you would use to answer: {topic}',
    },
};

// Difficulty levels per family (1-4)
const FAMILY_CONTENT = {
    'forced-verbalization': {
        1: { topics: ['your desk', 'a cup', 'your shoes', 'a window', 'your phone', 'a pen', 'your chair'], label: 'Concrete objects' },
        2: { topics: ['time', 'silence', 'effort', 'change', 'trust', 'patience', 'fear'], label: 'Abstract nouns' },
        3: { topics: ['how habits form', 'why people procrastinate', 'how decisions happen', 'why communication fails'], label: 'Abstract processes' },
        4: { topics: ['umbrella → democracy → velocity', 'blue → contract → childhood', 'salt → algorithm → memory'], label: 'Random word chains' },
    },
    'thought-to-speech': {
        1: { topics: ['what to eat for dinner', 'whether to take an umbrella', 'which route to take home'], label: 'Everyday decisions' },
        2: { topics: ['spending now vs saving', 'working late vs rest', 'saying yes vs protecting time'], label: 'Simple tradeoffs' },
        3: { topics: ['choosing a career path', 'deciding where to live', 'whether to change jobs'], label: 'Multi-variable decisions' },
        4: { topics: ['loyalty vs honesty', 'safety vs freedom', 'individual vs collective good'], label: 'Value conflicts' },
    },
    'structure-first': {
        1: { topics: ['why routines matter', 'how to give feedback', 'what makes teams work'], structures: ['3 points', 'problem → cause → solution', 'before → after'], providedStructure: true, label: 'Structure provided' },
        2: { topics: ['why clarity is hard', 'how priorities shift', 'what makes advice useful'], structures: ['3 points', 'compare/contrast', 'timeline'], providedStructure: 'choose', label: 'Choose structure' },
        3: { topics: ['how to handle uncertainty', 'why people resist change', 'what makes learning stick'], structures: null, providedStructure: false, label: 'Invent structure' },
        4: { topics: ['how systems fail', 'why communication breaks down', 'how trust is built'], structures: null, providedStructure: false, switchMidway: true, label: 'Switch structure midway' },
    },
    'constraint-heavy': {
        1: { topics: ['why deadlines help', 'how to say no', 'what makes writing clear'], constraints: ['only one reason', 'no examples', 'one sentence only', 'only use analogies'], count: 1, label: 'One constraint' },
        2: { topics: ['how habits form', 'why people disagree', 'what makes meetings useful'], constraints: ['one reason AND no jargon', 'one analogy AND under 30 words', 'no negatives AND one example'], count: 2, label: 'Two constraints' },
        3: { topics: ['how to prioritize', 'why simple is hard', 'what makes feedback work'], constraints: ['be specific but give no examples', 'be brief but complete', 'be simple but not simplistic'], count: 2, conflicting: true, label: 'Conflicting constraints' },
        4: { topics: ['how decisions are made', 'why plans fail', 'what makes ideas spread'], constraints: ['start with examples, then only logic', 'start abstract, then only concrete'], midChange: true, label: 'Constraint changes mid-speech' },
    },
    'frame-recovery': {
        1: { topics: ['What\'s the best way to be productive?', 'How do you become successful?', 'What\'s the secret to happiness?'], label: 'Mildly vague' },
        2: { topics: ['How do you balance work-life while maximizing output and staying healthy?', 'What\'s the optimal routine for energy, focus, and creativity?'], label: 'Overloaded question' },
        3: { topics: ['Why is remote work destroying culture?', 'Why do smart people make bad decisions?', 'Why is technology making us dumber?'], label: 'Biased assumption' },
        4: { topics: ['Why do you always freeze when speaking?', 'Why can\'t you just be confident?', 'Why do you overthink everything?'], label: 'Emotionally provocative' },
    },
    'perspective-switch': {
        1: { topics: ['why planning matters', 'how to handle mistakes', 'what makes a good decision'], perspectives: ['a teacher', 'an engineer', 'a parent', 'a coach'], label: 'Familiar roles' },
        2: { topics: ['why rules exist', 'how progress happens', 'what makes something fair'], perspectives: ['a historian', 'a philosopher', 'an economist', 'a scientist'], label: 'Unfamiliar roles' },
        3: { topics: ['why this approach works', 'how this could fail', 'what I\'m missing'], perspectives: ['someone who disagrees', 'your harshest critic', 'a skeptic'], label: 'Opposing roles' },
        4: { topics: ['how to solve this problem', 'why this matters', 'what should be done'], perspectives: null, switchMidway: true, label: 'Switch roles mid-answer' },
    },
    'emotional-load': {
        1: { topics: ['what you did today', 'how you approach problems', 'what you learned recently'], contexts: ['you have plenty of time', 'no one is listening', 'this is just practice'], label: 'Neutral stakes' },
        2: { topics: ['why your approach works', 'how you handle pressure', 'what you\'re good at'], contexts: ['you are being evaluated', 'someone is taking notes', 'this will be reviewed'], label: 'Mild judgment' },
        3: { topics: ['a mistake you made', 'something you struggle with', 'a weakness you have'], contexts: ['this relates to a past failure', 'you\'ve struggled with this', 'this matters personally'], label: 'Personal relevance' },
        4: { topics: ['why you should be trusted', 'how you\'ll do better', 'what you learned from failing'], contexts: ['you just failed publicly', 'someone important is disappointed', 'you have one chance'], label: 'Failure scenario' },
    },
    'micro-start': {
        1: { topics: ['What did you do today?', 'What\'s your favorite food?', 'Name one thing you see right now.', 'What\'s the weather like?'], label: 'Obvious questions' },
        2: { topics: ['What is creativity?', 'Why do people lie?', 'What makes something fair?', 'How do you know what\'s true?'], label: 'Abstract questions' },
        3: { topics: ['Why should I trust you?', 'What makes you qualified?', 'Prove you understand this.', 'Convince me you\'re right.'], label: 'Hostile questions' },
        4: { topics: null, random: true, label: 'Random injection' },
    },
};

// General topics pool
const GENERAL_TOPICS = [
    'why deadlines improve output',
    'when to break rules',
    'how to handle disagreement',
    'what makes feedback useful',
    'why simple is hard',
    'when intuition beats analysis',
    'how habits shape identity',
    'why people resist change',
    'what makes communication fail',
    'how to decide with incomplete info',
    'why expertise can be a liability',
    'when consensus is harmful',
    'how to prioritize under pressure',
    'why clarity requires effort',
    'what makes trust fragile',
];

// Corrupt prompts (for prompt corruption engine)
const CORRUPTIONS = [
    { type: 'vague', transform: (t) => `something about ${t.split(' ').slice(0, 3).join(' ')}...` },
    { type: 'overloaded', transform: (t) => `${t}, and also how it relates to everything else` },
    { type: 'hostile', transform: (t) => `Why would anyone care about ${t}?` },
    { type: 'assumption', transform: (t) => `Given that ${t} is obviously wrong, explain why people believe it` },
    { type: 'interruption', transform: (t) => `Wait, actually — ${t}` },
];

function pickRandom(arr) {
    if (!arr || arr.length === 0) return null;
    return arr[Math.floor(Math.random() * arr.length)];
}

function pickRandomN(arr, n) {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
}

// Time based on family and difficulty
function getTime(familyId, difficulty) {
    if (familyId === 'micro-start') return 15; // First sentence only
    if (familyId === 'forced-verbalization') return [30, 45, 60, 90][difficulty - 1];
    // Most families: easier = more time
    return [60, 50, 40, 30][difficulty - 1];
}

export function generatePrompt(familyId, difficulty = 1) {
    const family = Object.values(PROMPT_FAMILIES).find(f => f.id === familyId);
    if (!family) throw new Error(`Unknown family: ${familyId}`);

    const content = FAMILY_CONTENT[familyId]?.[difficulty];
    if (!content) throw new Error(`No content for ${familyId} level ${difficulty}`);

    const time = getTime(familyId, difficulty);
    let prompt = { family, difficulty, time, levelLabel: content.label };

    switch (familyId) {
        case 'forced-verbalization':
            prompt.topic = pickRandom(content.topics);
            prompt.instruction = family.frame.replace('{time}', time).replace('{topic}', prompt.topic);
            break;

        case 'thought-to-speech':
            prompt.topic = pickRandom(content.topics);
            prompt.instruction = family.frame.replace('{topic}', prompt.topic);
            break;

        case 'structure-first':
            prompt.topic = pickRandom(content.topics);
            prompt.instruction = family.frame.replace('{topic}', prompt.topic);
            if (content.providedStructure === true) {
                prompt.providedStructure = pickRandom(content.structures);
                prompt.instruction += ` Use: ${prompt.providedStructure}`;
            } else if (content.providedStructure === 'choose') {
                prompt.structureOptions = content.structures;
                prompt.instruction += ` Choose: ${content.structures.join(' / ')}`;
            }
            if (content.switchMidway) {
                prompt.instruction += ' Switch to a different structure midway.';
            }
            break;

        case 'constraint-heavy':
            prompt.topic = pickRandom(content.topics);
            const constraint = pickRandom(content.constraints);
            prompt.constraint = constraint;
            prompt.instruction = family.frame.replace('{topic}', prompt.topic).replace('{constraint}', constraint);
            if (content.midChange) {
                prompt.instruction += ' (Constraint changes midway)';
            }
            break;

        case 'frame-recovery':
            prompt.topic = pickRandom(content.topics);
            prompt.instruction = family.frame.replace('{topic}', prompt.topic);
            break;

        case 'perspective-switch':
            prompt.topic = pickRandom(content.topics);
            if (content.switchMidway) {
                const perspectives = pickRandomN(['teacher', 'critic', 'engineer', 'optimist', 'skeptic'], 2);
                prompt.perspective = perspectives[0];
                prompt.switchTo = perspectives[1];
                prompt.instruction = family.frame.replace('{topic}', prompt.topic).replace('{perspective}', prompt.perspective);
                prompt.instruction += ` Midway, switch to a ${prompt.switchTo}.`;
            } else {
                prompt.perspective = pickRandom(content.perspectives);
                prompt.instruction = family.frame.replace('{topic}', prompt.topic).replace('{perspective}', prompt.perspective);
            }
            break;

        case 'emotional-load':
            prompt.topic = pickRandom(content.topics);
            prompt.emotionalContext = pickRandom(content.contexts);
            prompt.instruction = family.frame.replace('{topic}', prompt.topic).replace('{emotionalContext}', prompt.emotionalContext);
            break;

        case 'micro-start':
            if (content.random) {
                prompt.topic = pickRandom([...GENERAL_TOPICS, ...FAMILY_CONTENT['thought-to-speech'][4].topics]);
            } else {
                prompt.topic = pickRandom(content.topics);
            }
            prompt.instruction = family.frame.replace('{topic}', prompt.topic);
            break;
    }

    prompt.failureSignal = family.failureSignal;
    return prompt;
}

// Corrupt a prompt (for corruption engine)
export function corruptPrompt(prompt) {
    const corruption = pickRandom(CORRUPTIONS);
    return {
        ...prompt,
        originalTopic: prompt.topic,
        topic: corruption.transform(prompt.topic || prompt.instruction || ''),
        corruptionType: corruption.type,
        isCorrupted: true,
    };
}

// Generate from Gemini API with fallback
export async function generateFromGemini(familyId, difficulty, apiKey) {
    if (!apiKey) return null;

    const family = Object.values(PROMPT_FAMILIES).find(f => f.id === familyId);
    if (!family) return null;

    const systemPrompt = `Generate a cognitive training prompt for "${family.name}".
Goal: ${family.goal}
Difficulty: ${difficulty}/4

Return JSON only:
{"topic": "...", "instruction": "..."}

Be specific. Match difficulty ${difficulty}.`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: systemPrompt }] }],
                generationConfig: { temperature: 0.9, maxOutputTokens: 200 },
            }),
        });

        if (!response.ok) return null;

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) return null;

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) return null;

        const parsed = JSON.parse(jsonMatch[0]);
        const time = getTime(familyId, difficulty);

        return {
            family,
            difficulty,
            time,
            topic: parsed.topic,
            instruction: parsed.instruction,
            failureSignal: family.failureSignal,
            levelLabel: `AI (Level ${difficulty})`,
            fromGemini: true,
        };
    } catch (e) {
        console.error('Gemini API error:', e);
        return null;
    }
}

// Get all families for UI
export function getFamilies() {
    return Object.values(PROMPT_FAMILIES);
}

// Get difficulty info for a family
export function getDifficultyInfo(familyId) {
    const content = FAMILY_CONTENT[familyId];
    if (!content) return [];
    return Object.entries(content).map(([level, data]) => ({
        level: parseInt(level),
        label: data.label,
    }));
}

// Recovery protocol for blanking
export const RECOVERY_PROTOCOL = {
    instruction: 'If you blank, say one of these out loud:',
    phrases: [
        '"The core point is..."',
        '"What I\'m trying to say is..."',
        '"Let me back up..."',
        '"Actually, the simplest version is..."',
    ],
    rule: 'Never go silent. Bad words > no words.',
};
