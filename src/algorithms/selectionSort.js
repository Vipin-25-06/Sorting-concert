/**
 * Records Selection Sort operations on a copy of the input array.
 * Finds the minimum element in each unsorted suffix and swaps it into place.
 */
export function selectionSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;

    for (let j = i + 1; j < n; j++) {
      const candidateVal = arr[j];
      const currentMinVal = arr[minIndex];
      comparisons++;
      arrayAccesses += 2;

      const isSmaller = candidateVal < currentMinVal;
      steps.push({
        type: 'compare',
        indices: [minIndex, j],
        values: [currentMinVal, candidateVal],
        minIndex: isSmaller ? j : minIndex,
        activeRange: [i, n - 1],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 2,
        message: isSmaller
          ? `Comparing current min at index ${minIndex} (${currentMinVal}) with index ${j} (${candidateVal}). New minimum found at index ${j}.`
          : `Comparing current min at index ${minIndex} (${currentMinVal}) with index ${j} (${candidateVal}). Keeping minimum at index ${minIndex}.`,
      });

      if (isSmaller) {
        minIndex = j;
      }
    }

    if (minIndex !== i) {
      const valI = arr[i];
      const valMin = arr[minIndex];
      arr[i] = valMin;
      arr[minIndex] = valI;
      swaps++;
      arrayAccesses += 4;

      steps.push({
        type: 'swap',
        indices: [i, minIndex],
        prevValues: [valI, valMin],
        newValues: [valMin, valI],
        activeRange: [i, n - 1],
        comparisons: 0,
        swaps: 1,
        writes: 0,
        accesses: 4,
        message: `Swapped index ${i} (${valI}) with minimum element at index ${minIndex} (${valMin}).`,
      });
    }

    steps.push({
      type: 'markSorted',
      indices: [i],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Index ${i} (value ${arr[i]}) is now confirmed in its final sorted position.`,
    });
  }

  if (n > 0) {
    steps.push({
      type: 'markSorted',
      indices: [n - 1],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Index ${n - 1} (value ${arr[n - 1]}) is the last remaining element and is sorted.`,
    });
  }

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Selection Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${swaps} swaps.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps, writes: 0, arrayAccesses },
  };
}
