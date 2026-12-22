/**
 * Creates a fresh playback state for stepping through recorded sort operations.
 */
export function createInitialPlaybackState(initialArray) {
  return {
    array: [...initialArray],
    stepIndex: -1,
    activeIndices: [],
    activeType: null,
    pivotIndex: null,
    minIndex: null,
    activeRange: null,
    sortedIndices: new Set(),
    addedSortedHistory: [],
    currentStep: null,
    message: 'Ready. Press Start to animate or Next Step to inspect each operation.',
    metrics: {
      comparisons: 0,
      swaps: 0,
      writes: 0,
      arrayAccesses: 0,
    },
    completed: false,
  };
}

/**
 * Applies the next step event and returns the new immutable playback state.
 */
export function stepForward(state, steps) {
  const nextIndex = state.stepIndex + 1;
  if (nextIndex >= steps.length) {
    return state;
  }

  const step = steps[nextIndex];
  const nextArray = [...state.array];
  const nextSorted = new Set(state.sortedIndices);
  const addedSorted = [];

  let activeIndices = [];
  let activeType = step.type;
  let pivotIndex = step.pivotIndex ?? null;
  let minIndex = step.minIndex ?? null;
  let activeRange = step.activeRange ?? state.activeRange;
  let completed = false;

  if (step.type === 'compare') {
    activeIndices = step.indices;
  } else if (step.type === 'swap') {
    const [i, j] = step.indices;
    nextArray[i] = step.newValues[0];
    nextArray[j] = step.newValues[1];
    activeIndices = step.indices;
  } else if (step.type === 'write') {
    const [i] = step.indices;
    nextArray[i] = step.newValue;
    activeIndices = step.indices;
  } else if (step.type === 'pivot') {
    activeIndices = step.indices;
    pivotIndex = step.pivotIndex;
  } else if (step.type === 'range') {
    activeIndices = step.indices || [];
    activeRange = step.activeRange;
    activeType = 'range';
  } else if (step.type === 'markSorted') {
    for (const idx of step.indices) {
      if (!nextSorted.has(idx)) {
        nextSorted.add(idx);
        addedSorted.push(idx);
      }
    }
    activeIndices = [];
  } else if (step.type === 'complete') {
    for (let i = 0; i < nextArray.length; i++) {
      if (!nextSorted.has(i)) {
        nextSorted.add(i);
        addedSorted.push(i);
      }
    }
    activeIndices = [];
    activeRange = null;
    pivotIndex = null;
    minIndex = null;
    completed = true;
  }

  return {
    array: nextArray,
    stepIndex: nextIndex,
    activeIndices,
    activeType,
    pivotIndex,
    minIndex,
    activeRange,
    sortedIndices: nextSorted,
    addedSortedHistory: [...state.addedSortedHistory, addedSorted],
    currentStep: step,
    message: step.message,
    metrics: {
      comparisons: state.metrics.comparisons + step.comparisons,
      swaps: state.metrics.swaps + step.swaps,
      writes: state.metrics.writes + step.writes,
      arrayAccesses: state.metrics.arrayAccesses + step.accesses,
    },
    completed,
  };
}

/**
 * Reverses the current step event accurately using stored previous values
 * and the addedSortedHistory stack.
 */
export function stepBackward(state, steps) {
  if (state.stepIndex < 0) {
    return state;
  }

  const currentStep = steps[state.stepIndex];
  const prevArray = [...state.array];
  const prevSorted = new Set(state.sortedIndices);
  const nextHistory = state.addedSortedHistory.slice(0, -1);
  const lastAdded = state.addedSortedHistory[state.addedSortedHistory.length - 1] || [];

  for (const idx of lastAdded) {
    prevSorted.delete(idx);
  }

  if (currentStep.type === 'swap') {
    const [i, j] = currentStep.indices;
    prevArray[i] = currentStep.prevValues[0];
    prevArray[j] = currentStep.prevValues[1];
  } else if (currentStep.type === 'write') {
    const [i] = currentStep.indices;
    prevArray[i] = currentStep.prevValue;
  }

  const newIndex = state.stepIndex - 1;
  const landedStep = newIndex >= 0 ? steps[newIndex] : null;

  return {
    array: prevArray,
    stepIndex: newIndex,
    activeIndices: landedStep && landedStep.type !== 'markSorted' ? landedStep.indices || [] : [],
    activeType: landedStep ? landedStep.type : null,
    pivotIndex: landedStep ? (landedStep.pivotIndex ?? null) : null,
    minIndex: landedStep ? (landedStep.minIndex ?? null) : null,
    activeRange: landedStep ? (landedStep.activeRange ?? null) : null,
    sortedIndices: prevSorted,
    addedSortedHistory: nextHistory,
    currentStep: landedStep,
    message: landedStep
      ? landedStep.message
      : 'Back at initial unsorted state. Press Start or Next Step.',
    metrics: {
      comparisons: Math.max(0, state.metrics.comparisons - currentStep.comparisons),
      swaps: Math.max(0, state.metrics.swaps - currentStep.swaps),
      writes: Math.max(0, state.metrics.writes - currentStep.writes),
      arrayAccesses: Math.max(0, state.metrics.arrayAccesses - currentStep.accesses),
    },
    completed: false,
  };
}
