import type {
  GenerationHistoryStep,
  GenerationProbability,
  GenerativeProgress,
} from "../types";

export interface Candidate {
  token: string;
  probability: number;
}
export interface SamplingSettings {
  temperature: number;
  topK: 0 | 1 | 2 | 3;
  topP: number;
}
export const storyPrefix = "閉館後、図書館の奥で";
export const storyCandidateTable = {
  first: [
    { token: "猫が", probability: 0.55 },
    { token: "時計が", probability: 0.3 },
    { token: "足音が", probability: 0.15 },
  ],
  cat: [
    { token: "鳴いた", probability: 0.55 },
    { token: "眠っていた", probability: 0.3 },
    { token: "駆け出した", probability: 0.15 },
  ],
  clock: [
    { token: "鳴った", probability: 0.6 },
    { token: "止まった", probability: 0.25 },
    { token: "動き出した", probability: 0.15 },
  ],
  footsteps: [
    { token: "響いた", probability: 0.6 },
    { token: "消えた", probability: 0.25 },
    { token: "近づいた", probability: 0.15 },
  ],
  period: [{ token: "。", probability: 1 }],
  person: [
    { token: "司書は", probability: 0.65 },
    { token: "館長は", probability: 0.35 },
  ],
  reaction: [
    { token: "驚いた", probability: 0.45 },
    { token: "微笑んだ", probability: 0.3 },
    { token: "耳を澄ませた", probability: 0.25 },
  ],
} as const;
export const maxGenerationSteps = 6;
export function candidatesFor(tokens: readonly string[]): readonly Candidate[] {
  switch (tokens.length) {
    case 0:
      return storyCandidateTable.first;
    case 1:
      return tokens[0] === "猫が"
        ? storyCandidateTable.cat
        : tokens[0] === "時計が"
          ? storyCandidateTable.clock
          : tokens[0] === "足音が"
            ? storyCandidateTable.footsteps
            : [];
    case 2:
    case 5:
      return storyCandidateTable.period;
    case 3:
      return storyCandidateTable.person;
    case 4:
      return storyCandidateTable.reaction;
    default:
      return [];
  }
}
function normalize(values: readonly number[]) {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(total) || total <= 0) throw Error("確率を正規化できません");
  return values.map((value) => value / total);
}
export function temperatureDistribution(
  candidates: readonly Candidate[],
  temperature: number,
) {
  if (!Number.isFinite(temperature) || temperature < 0 || temperature > 2)
    throw Error("Temperatureは0〜2で指定してください");
  if (!candidates.length) throw Error("候補がありません");
  if (
    candidates.some(
      (candidate) =>
        !candidate.token ||
        !Number.isFinite(candidate.probability) ||
        candidate.probability < 0,
    )
  )
    throw Error("候補確率が不正です");
  const positive = candidates.map((candidate) => candidate.probability);
  if (!positive.some((value) => value > 0)) throw Error("正の確率が必要です");
  if (temperature === 0) {
    let best = 0;
    for (let i = 1; i < positive.length; i++)
      if (positive[i] > positive[best]) best = i;
    return positive.map((_, index) => (index === best ? 1 : 0));
  }
  const logits = positive.map((value) =>
    value === 0 ? Number.NEGATIVE_INFINITY : Math.log(value) / temperature,
  );
  const max = Math.max(...logits);
  const exps = logits.map((value) =>
    value === Number.NEGATIVE_INFINITY ? 0 : Math.exp(value - max),
  );
  return normalize(exps);
}
export function samplingDistribution(
  candidates: readonly Candidate[],
  settings: SamplingSettings,
) {
  if (![0, 1, 2, 3].includes(settings.topK)) throw Error("Top-kが不正です");
  if (!Number.isFinite(settings.topP) || settings.topP < 0.1 || settings.topP > 1)
    throw Error("Top-pは0.1〜1で指定してください");
  const base = normalize(candidates.map((candidate) => candidate.probability));
  const temperature = temperatureDistribution(candidates, settings.temperature);
  const ranked = candidates
    .map((candidate, index) => ({ candidate, index, probability: temperature[index] }))
    .sort((a, b) => b.probability - a.probability || a.index - b.index);
  const kCount = settings.temperature === 0
    ? 1
    : settings.topK === 0
      ? ranked.length
      : Math.min(settings.topK, ranked.length);
  const afterKSet = new Set(ranked.slice(0, Math.max(1, kCount)).map((row) => row.index));
  const afterKRaw = candidates.map((_, index) => (afterKSet.has(index) ? temperature[index] : 0));
  const afterTopK = normalize(afterKRaw);
  const afterKRanked = ranked.filter((row) => afterKSet.has(row.index));
  const pSet = new Set<number>();
  let cumulative = 0;
  for (const row of afterKRanked) {
    pSet.add(row.index);
    cumulative += afterTopK[row.index];
    if (cumulative + 1e-12 >= settings.topP) break;
  }
  if (!pSet.size) pSet.add(afterKRanked[0].index);
  const finalRaw = candidates.map((_, index) => (pSet.has(index) ? afterTopK[index] : 0));
  const final = normalize(finalRaw);
  const rows: GenerationProbability[] = candidates.map((candidate, index) => ({
    token: candidate.token,
    base: base[index],
    temperature: temperature[index],
    afterTopK: afterTopK[index],
    final: final[index],
    included: final[index] > 0,
  }));
  const sampling = [...rows]
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.included)
    .sort((a, b) => b.row.final - a.row.final || a.index - b.index);
  return { rows, sampling };
}
export function nextRandom(state: number) {
  if (!Number.isInteger(state) || state < 0 || state > 0xffffffff)
    throw Error("乱数状態が不正です");
  const nextState = (state + 0x6d2b79f5) >>> 0;
  let value = nextState;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return { state: nextState, value: ((value ^ (value >>> 14)) >>> 0) / 4294967296 };
}
export function generatedText(tokens: readonly string[]) {
  return storyPrefix + tokens.join("");
}
export function generateOne(progress: GenerativeProgress): GenerativeProgress {
  if (progress.step >= maxGenerationSteps) return progress;
  const candidates = candidatesFor(progress.tokens);
  if (!candidates.length) throw Error("現在の文章に続く候補がありません");
  const settings: SamplingSettings = {
    temperature: progress.temperature,
    topK: progress.topK,
    topP: progress.topP,
  };
  const distribution = samplingDistribution(candidates, settings);
  const random = progress.temperature === 0
    ? { state: progress.rngState, value: 0 }
    : nextRandom(progress.rngState);
  let cumulative = 0;
  let chosen = distribution.sampling.at(-1)!.row;
  for (const candidate of distribution.sampling) {
    cumulative += candidate.row.final;
    if (random.value < cumulative) {
      chosen = candidate.row;
      break;
    }
  }
  const history: GenerationHistoryStep = {
    step: progress.step,
    token: chosen.token,
    randomValue: random.value,
    stateBefore: progress.rngState,
    stateAfter: random.state,
    temperature: progress.temperature,
    topK: progress.topK,
    topP: progress.topP,
    probabilities: distribution.rows,
  };
  return {
    ...progress,
    tokens: [...progress.tokens, chosen.token],
    step: progress.step + 1,
    rngState: random.state,
    history: [...progress.history, history],
  };
}
export function generateAll(progress: GenerativeProgress) {
  let next = progress;
  while (next.step < maxGenerationSteps) next = generateOne(next);
  return next;
}
export function resetGeneration(progress: GenerativeProgress, seed = progress.initialSeed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff)
    throw Error("シードは0〜4294967295の整数で指定してください");
  return {
    ...progress,
    initialSeed: seed,
    rngState: seed,
    tokens: [],
    step: 0,
    history: [],
  };
}
export function runStory(seed: number, settings: SamplingSettings) {
  const initial = resetGeneration(newGenerativeProgress(), seed);
  return generateAll({ ...initial, ...settings });
}
export const newGenerativeProgress = (): GenerativeProgress => ({
  id: "progress-L011",
  lessonId: "L011",
  stage: "intro",
  visited: ["intro"],
  initialSeed: 12345,
  rngState: 12345,
  comparisonSeed: 12345,
  tokens: [],
  step: 0,
  temperature: 1,
  topK: 0,
  topP: 1,
  history: [],
  comparisons: [],
  calculationOpen: false,
  historyOpen: false,
  openDives: [],
  questionIndex: 0,
  sessionId: crypto.randomUUID(),
  updatedAt: new Date().toISOString(),
  completed: false,
});
export const generativeFinished = (progress: GenerativeProgress) =>
  ["intro", "candidates", "generation", "temperature", "sampling", "comparison", "ending"].every(
    (stage) => progress.visited.includes(stage as GenerativeProgress["stage"]),
  );
