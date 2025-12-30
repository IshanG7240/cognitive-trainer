# Cognitive Trainer

Private cognitive training system. Not a product.

## What This Trains

- **Idea synthesis latency** - time from prompt → first coherent thought
- **Structure stability** - holding a plan in working memory while speaking
- **Semantic compression** - saying the core idea without rambling  
- **Perspective switching** - audience-aware framing

## What This Does NOT Train

- Charisma
- Accent/pronunciation
- Anxiety reduction
- Polish

## System Architecture

4 components only:

1. **Prompt generator** - structured stressors with position, audience, goal, constraint, time
2. **Timer** - 7s prep (hard), fixed speaking window, no pause
3. **Recording** - captures audio for playback
4. **Reflection** - factual-only debrief questions

No dashboards. No scores. No AI coach.

## Usage

```bash
npm install
npm run dev
```

## How It Works

1. Click "Start Session"
2. **Prep phase (10s)**: Read the prompt. Lock a structure in memory. DO NOT WRITE.
3. **Speaking phase**: Timer starts. Speak. If you blank, keep speaking.
4. **Reflection**: Answer factual questions only:
   - Did I have a clear first sentence?
   - Did I maintain structure?
   - Where did I ramble?
   - What was the core idea I should have said?

## Prompt Structure

Each prompt defines:
- **Claim** - stance you must take
- **Audience** - who you're speaking to
- **Goal** - persuade / explain / defend / critique
- **Constraint** - e.g., no examples, must use one analogy
- **Time** - 30-90 seconds
- **Structure** - one of several frameworks to hold in memory

If prompts don't feel mentally uncomfortable, they're too easy.

## Timing Rules (Non-Negotiable)

- 10 seconds max prep
- Fixed speaking window
- No pause
- No restart

If you "blank", keep speaking. That's the point.

## Structure Forcing

Before speaking, silently lock one structure:
- Claim → Reason → Example → Close
- Problem → Cause → Implication
- Thesis → 3 Bullets → Summary
- What → So What → Now What
- Hook → Body → Close
- Position → Evidence → Rebuttal → Conclusion

Do NOT write it down. Hold it in memory.

## Reflection Rules

After each run, factual only:
- Did I have a clear first sentence?
- Did I maintain a structure?
- Where did I ramble?
- What was the core idea I should have said?

Do NOT rate yourself emotionally.
Do NOT say "confidence", "clarity", etc.
Keep it factual.

## Progression

Progression is NOT harder topics. It's harder constraints:
- Shorter time
- More hostile audience
- Forced counter-argument
- Switching stance mid-speech
- Abstract topics (ethics, systems, tradeoffs)

Track progress qualitatively:
- Faster start
- Fewer mental restarts
- Tighter endings

## Why No AI (Initially)

Cons of using AI early:
- Externalizes judgment too early
- Gives false precision
- Masks your own awareness gaps

Develop internal critique first.

Add AI later only for:
- Filler word counts
- Speech rate
- Structure detection

Never let AI tell you "good job" or "be more confident".
