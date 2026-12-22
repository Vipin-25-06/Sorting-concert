/**
 * Records Bubble Sort operations on a copy of the input array.
 * Includes early exit when a full pass completes without swaps.
 */
export function bubbleSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;

    for (let j = 0; j < n - i - 1; j++) {
      const leftVal = arr[j];
      const rightVal = arr[j + 1];
      comparisons++;
      arrayAccesses += 2;

      const willSwap = leftVal > rightVal;
      steps.push({
        type: 'compare',
        indices: [j, j + 1],
        values: [leftVal, rightVal],
        activeRange: [0, n - i - 1],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 2,
        message: willSwap
          ? `Comparing index ${j} (value ${leftVal}) and index ${j + 1} (value ${rightVal}). ${leftVal} > ${rightVal}, swap needed.`
          : `Comparing index ${j} (value ${leftVal}) and index ${j + 1} (value ${rightVal}). Already in order.`,
      });

      if (willSwap) {
        arr[j] = rightVal;
        arr[j + 1] = leftVal;
        swaps++;
        arrayAccesses += 4;
        swapped = true;

        steps.push({
          type: 'swap',
          indices: [j, j + 1],
          prevValues: [leftVal, rightVal],
          newValues: [rightVal, leftVal],
          activeRange: [0, n - i - 1],
          comparisons: 0,
          swaps: 1,
          writes: 0,
          accesses: 4,
          message: `Swapped index ${j} (${leftVal}) with index ${j + 1} (${rightVal}).`,
        });
      }
    }

    const sortedIndex = n - i - 1;
    steps.push({
      type: 'markSorted',
      indices: [sortedIndex],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Index ${sortedIndex} (value ${arr[sortedIndex]}) is now in its final sorted position.`,
    });

    if (!swapped) {
      const remaining = [];
      for (let k = 0; k < sortedIndex; k++) {
        remaining.push(k);
      }
      if (remaining.length > 0) {
        steps.push({
          type: 'markSorted',
          indices: remaining,
          comparisons: 0,
          swaps: 0,
          writes: 0,
          accesses: 0,
          message: 'No swaps occurred during this pass — remaining elements are already sorted.',
        });
      }
      break;
    }

    if (i === n - 2) {
      steps.push({
        type: 'markSorted',
        indices: [0],
        comparisons: 0,
        swaps: 0,
        writes: 0,
        accesses: 0,
        message: `Index 0 (value ${arr[0]}) is the last remaining element and is now sorted.`,
      });
    }
  }

  if (n === 1) {
    steps.push({
      type: 'markSorted',
      indices: [0],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: 'Single-element array is already sorted.',
    });
  }

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Bubble Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${swaps} swaps.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps, writes: 0, arrayAccesses },
  };
}
