/**
 * Records Insertion Sort operations using real element shifts and insertions.
 * Tracks writes accurately instead of representing shifts as swaps.
 */
export function insertionSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let writes = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    arrayAccesses += 1;
    let j = i - 1;

    steps.push({
      type: 'range',
      indices: [i],
      activeRange: [0, i],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 1,
      message: `Selecting key value ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
    });

    while (j >= 0) {
      const currentVal = arr[j];
      comparisons++;
      arrayAccesses += 1;

      const shouldShift = currentVal > key;
      steps.push({
        type: 'compare',
        indices: [j, j + 1],
        values: [currentVal, key],
        activeRange: [0, i],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 1,
        message: shouldShift
          ? `Comparing index ${j} (value ${currentVal}) with key ${key}. ${currentVal} > ${key}, shifting right.`
          : `Comparing index ${j} (value ${currentVal}) with key ${key}. Found insertion spot at index ${j + 1}.`,
      });

      if (!shouldShift) {
        break;
      }

      const overwritten = arr[j + 1];
      arr[j + 1] = currentVal;
      writes++;
      arrayAccesses += 2;

      steps.push({
        type: 'write',
        indices: [j + 1],
        prevValue: overwritten,
        newValue: currentVal,
        activeRange: [0, i],
        comparisons: 0,
        swaps: 0,
        writes: 1,
        accesses: 2,
        message: `Shifted value ${currentVal} from index ${j} to index ${j + 1}.`,
      });

      j--;
    }

    if (j + 1 !== i) {
      const overwritten = arr[j + 1];
      arr[j + 1] = key;
      writes++;
      arrayAccesses += 1;

      steps.push({
        type: 'write',
        indices: [j + 1],
        prevValue: overwritten,
        newValue: key,
        activeRange: [0, i],
        comparisons: 0,
        swaps: 0,
        writes: 1,
        accesses: 1,
        message: `Inserted key value ${key} at index ${j + 1}. Prefix [0..${i}] is now ordered.`,
      });
    }
  }

  if (n > 0) {
    const allIndices = Array.from({ length: n }, (_, index) => index);
    steps.push({
      type: 'markSorted',
      indices: allIndices,
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: 'All elements have been inserted — array is fully sorted.',
    });
  }

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Insertion Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${writes} writes.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps: 0, writes, arrayAccesses },
  };
}
