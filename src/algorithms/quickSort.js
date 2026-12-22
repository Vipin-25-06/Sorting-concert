/**
 * Records Quick Sort operations using Lomuto partitioning.
 * Highlights the pivot and confirms its final index after each partition.
 */
export function quickSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  function partition(low, high) {
    const pivotValue = arr[high];
    arrayAccesses += 1;

    steps.push({
      type: 'pivot',
      indices: [high],
      pivotIndex: high,
      activeRange: [low, high],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 1,
      message: `Partitioning [${low}..${high}] with pivot ${pivotValue} at index ${high}.`,
    });

    let i = low - 1;

    for (let j = low; j < high; j++) {
      const candidate = arr[j];
      comparisons++;
      arrayAccesses += 1;

      const lessOrEqual = candidate <= pivotValue;
      steps.push({
        type: 'compare',
        indices: [j, high],
        values: [candidate, pivotValue],
        pivotIndex: high,
        activeRange: [low, high],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 1,
        message: lessOrEqual
          ? `Comparing index ${j} (value ${candidate}) with pivot ${pivotValue}. ${candidate} ≤ ${pivotValue}, moving to left partition.`
          : `Comparing index ${j} (value ${candidate}) with pivot ${pivotValue}. ${candidate} > ${pivotValue}, keeping on right side.`,
      });

      if (lessOrEqual) {
        i++;
        if (i !== j) {
          const valI = arr[i];
          const valJ = arr[j];
          arr[i] = valJ;
          arr[j] = valI;
          swaps++;
          arrayAccesses += 4;

          steps.push({
            type: 'swap',
            indices: [i, j],
            prevValues: [valI, valJ],
            newValues: [valJ, valI],
            pivotIndex: high,
            activeRange: [low, high],
            comparisons: 0,
            swaps: 1,
            writes: 0,
            accesses: 4,
            message: `Swapped index ${i} (${valI}) with index ${j} (${valJ}) inside left partition.`,
          });
        }
      }
    }

    const pivotTarget = i + 1;
    if (pivotTarget !== high) {
      const valTarget = arr[pivotTarget];
      const valHigh = arr[high];
      arr[pivotTarget] = valHigh;
      arr[high] = valTarget;
      swaps++;
      arrayAccesses += 4;

      steps.push({
        type: 'swap',
        indices: [pivotTarget, high],
        prevValues: [valTarget, valHigh],
        newValues: [valHigh, valTarget],
        pivotIndex: pivotTarget,
        activeRange: [low, high],
        comparisons: 0,
        swaps: 1,
        writes: 0,
        accesses: 4,
        message: `Placed pivot ${valHigh} into its final index ${pivotTarget} by swapping with ${valTarget}.`,
      });
    }

    steps.push({
      type: 'markSorted',
      indices: [pivotTarget],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Pivot ${arr[pivotTarget]} is now finalized at index ${pivotTarget}.`,
    });

    return pivotTarget;
  }

  function sort(low, high) {
    if (low < high) {
      const pivotIndex = partition(low, high);
      sort(low, pivotIndex - 1);
      sort(pivotIndex + 1, high);
    } else if (low === high && low >= 0 && low < n) {
      steps.push({
        type: 'markSorted',
        indices: [low],
        comparisons: 0,
        swaps: 0,
        writes: 0,
        accesses: 0,
        message: `Single element at index ${low} (value ${arr[low]}) is in its final sorted position.`,
      });
    }
  }

  sort(0, n - 1);

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Quick Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${swaps} swaps.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps, writes: 0, arrayAccesses },
  };
}
