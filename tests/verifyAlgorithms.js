import { ALGORITHM_RUNNERS } from '../src/algorithms/index.js';
import { createInitialPlaybackState, stepForward, stepBackward } from '../src/utils/stepEngine.js';

const testCases = [
  { name: 'Random mixed', data: [42, 17, 8, 91, 25, 3, 66, 14, 58, 29] },
  { name: 'Already sorted', data: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: 'Reverse sorted', data: [90, 75, 60, 45, 30, 15, 0] },
  { name: 'Duplicate values', data: [5, 2, 5, 1, 2, 5, 0, 1, 2] },
  { name: 'Negative values', data: [-12, 45, -3, 0, -99, 18, -3, 7] },
  { name: 'All identical', data: [7, 7, 7, 7, 7] },
  { name: 'Two elements (unsorted)', data: [10, 2] },
  { name: 'Two elements (sorted)', data: [2, 10] },
  { name: 'Single element', data: [42] },
  { name: 'Empty array', data: [] },
  {
    name: 'Larger random (50 items)',
    data: Array.from({ length: 50 }, (_, i) => ((i * 37 + 13) % 100) - 30),
  },
];

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}

function sameMultiset(a, b) {
  if (a.length !== b.length) return false;
  const count = new Map();
  for (const x of a) count.set(x, (count.get(x) || 0) + 1);
  for (const x of b) {
    const c = count.get(x);
    if (!c) return false;
    count.set(x, c - 1);
  }
  return true;
}

let failures = 0;

for (const [algoId, runner] of Object.entries(ALGORITHM_RUNNERS)) {
  for (const testCase of testCases) {
    const originalCopy = [...testCase.data];
    const result = runner(testCase.data);

    // 1. Original array not mutated
    if (JSON.stringify(testCase.data) !== JSON.stringify(originalCopy)) {
      console.error(`FAIL [${algoId}] ${testCase.name}: input mutated!`);
      failures++;
      continue;
    }

    // 2. Final array sorted and preserves all elements
    if (!isSorted(result.finalArray) || !sameMultiset(testCase.data, result.finalArray)) {
      console.error(
        `FAIL [${algoId}] ${testCase.name}: incorrect output`,
        result.finalArray
      );
      failures++;
      continue;
    }

    // 3. Step totals strictly match step sum
    const sumComp = result.steps.reduce((s, e) => s + e.comparisons, 0);
    const sumSwap = result.steps.reduce((s, e) => s + e.swaps, 0);
    const sumWrite = result.steps.reduce((s, e) => s + e.writes, 0);
    const sumAccess = result.steps.reduce((s, e) => s + e.accesses, 0);

    if (
      sumComp !== result.totals.comparisons ||
      sumSwap !== result.totals.swaps ||
      sumWrite !== result.totals.writes ||
      sumAccess !== result.totals.arrayAccesses
    ) {
      console.error(`FAIL [${algoId}] ${testCase.name}: totals mismatch!`, {
        expected: result.totals,
        actual: { sumComp, sumSwap, sumWrite, sumAccess },
      });
      failures++;
      continue;
    }

    // 4. Replay every step forward via stepEngine and verify final array matches
    let state = createInitialPlaybackState(testCase.data);
    while (state.stepIndex < result.steps.length - 1) {
      state = stepForward(state, result.steps);
    }

    if (JSON.stringify(state.array) !== JSON.stringify(result.finalArray)) {
      console.error(`FAIL [${algoId}] ${testCase.name}: forward replay mismatch!`, {
        replayed: state.array,
        final: result.finalArray,
      });
      failures++;
      continue;
    }

    // 5. Replay every step backward and verify we return to exact initial array & zero stats
    while (state.stepIndex >= 0) {
      state = stepBackward(state, result.steps);
    }

    if (
      JSON.stringify(state.array) !== JSON.stringify(originalCopy) ||
      state.metrics.comparisons !== 0 ||
      state.metrics.swaps !== 0 ||
      state.metrics.writes !== 0 ||
      state.metrics.arrayAccesses !== 0 ||
      state.sortedIndices.size !== 0
    ) {
      console.error(`FAIL [${algoId}] ${testCase.name}: backward replay mismatch!`, state);
      failures++;
    }
  }
}

if (failures === 0) {
  console.log(
    `ALL PASSED: ${Object.keys(ALGORITHM_RUNNERS).length} algorithms × ${testCases.length} test cases (forward + backward replay verified).`
  );
} else {
  console.error(`${failures} test case(s) failed.`);
  process.exit(1);
}
