/**
 * Records Heap Sort operations by building a max-heap and repeatedly
 * extracting the root maximum into the growing sorted tail.
 */
export function heapSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let swaps = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  function heapify(heapSize, rootIndex, phaseLabel) {
    let largest = rootIndex;
    const left = 2 * rootIndex + 1;
    const right = 2 * rootIndex + 2;

    if (left < heapSize) {
      const leftVal = arr[left];
      const largestVal = arr[largest];
      comparisons++;
      arrayAccesses += 2;

      const leftBigger = leftVal > largestVal;
      steps.push({
        type: 'compare',
        indices: [largest, left],
        values: [largestVal, leftVal],
        activeRange: [0, heapSize - 1],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 2,
        message: leftBigger
          ? `[${phaseLabel}] Comparing node ${largest} (${largestVal}) with left child ${left} (${leftVal}). Left child is larger.`
          : `[${phaseLabel}] Comparing node ${largest} (${largestVal}) with left child ${left} (${leftVal}). Node stays largest.`,
      });

      if (leftBigger) {
        largest = left;
      }
    }

    if (right < heapSize) {
      const rightVal = arr[right];
      const largestVal = arr[largest];
      comparisons++;
      arrayAccesses += 2;

      const rightBigger = rightVal > largestVal;
      steps.push({
        type: 'compare',
        indices: [largest, right],
        values: [largestVal, rightVal],
        activeRange: [0, heapSize - 1],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 2,
        message: rightBigger
          ? `[${phaseLabel}] Comparing current largest ${largest} (${largestVal}) with right child ${right} (${rightVal}). Right child is larger.`
          : `[${phaseLabel}] Comparing current largest ${largest} (${largestVal}) with right child ${right} (${rightVal}). Keeping ${largest}.`,
      });

      if (rightBigger) {
        largest = right;
      }
    }

    if (largest !== rootIndex) {
      const rootVal = arr[rootIndex];
      const largestVal = arr[largest];
      arr[rootIndex] = largestVal;
      arr[largest] = rootVal;
      swaps++;
      arrayAccesses += 4;

      steps.push({
        type: 'swap',
        indices: [rootIndex, largest],
        prevValues: [rootVal, largestVal],
        newValues: [largestVal, rootVal],
        activeRange: [0, heapSize - 1],
        comparisons: 0,
        swaps: 1,
        writes: 0,
        accesses: 4,
        message: `[${phaseLabel}] Swapped parent index ${rootIndex} (${rootVal}) with larger child index ${largest} (${largestVal}).`,
      });

      heapify(heapSize, largest, phaseLabel);
    }
  }

  // Phase 1: Build max-heap bottom-up
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(n, i, 'Build Heap');
  }

  // Phase 2: Repeatedly extract the maximum element at index 0
  for (let end = n - 1; end > 0; end--) {
    const maxVal = arr[0];
    const endVal = arr[end];
    arr[0] = endVal;
    arr[end] = maxVal;
    swaps++;
    arrayAccesses += 4;

    steps.push({
      type: 'swap',
      indices: [0, end],
      prevValues: [maxVal, endVal],
      newValues: [endVal, maxVal],
      activeRange: [0, end],
      comparisons: 0,
      swaps: 1,
      writes: 0,
      accesses: 4,
      message: `[Extract Max] Swapped heap root (${maxVal}) with index ${end} (${endVal}).`,
    });

    steps.push({
      type: 'markSorted',
      indices: [end],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Maximum value ${arr[end]} is now locked at sorted index ${end}.`,
    });

    heapify(end, 0, 'Heapify');
  }

  if (n > 0) {
    steps.push({
      type: 'markSorted',
      indices: [0],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Root index 0 (value ${arr[0]}) is the final element and is sorted.`,
    });
  }

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Heap Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${swaps} swaps.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps, writes: 0, arrayAccesses },
  };
}
