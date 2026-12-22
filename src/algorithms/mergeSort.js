/**
 * Records Merge Sort operations with explicit divide ranges and merge writes.
 * Writes are tracked directly rather than misrepresented as swaps.
 */
export function mergeSort(inputArray) {
  const arr = [...inputArray];
  const n = arr.length;
  const steps = [];
  let comparisons = 0;
  let writes = 0;
  let arrayAccesses = 0;

  const startTime = performance.now();

  function merge(left, mid, right) {
    steps.push({
      type: 'range',
      indices: [],
      activeRange: [left, right],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Merging sorted halves [${left}..${mid}] and [${mid + 1}..${right}].`,
    });

    const leftCopy = [];
    const rightCopy = [];

    for (let i = left; i <= mid; i++) {
      leftCopy.push(arr[i]);
      arrayAccesses += 1;
    }
    for (let j = mid + 1; j <= right; j++) {
      rightCopy.push(arr[j]);
      arrayAccesses += 1;
    }

    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftCopy.length && j < rightCopy.length) {
      const leftVal = leftCopy[i];
      const rightVal = rightCopy[j];
      const leftIdx = left + i;
      const rightIdx = mid + 1 + j;
      comparisons++;

      const pickLeft = leftVal <= rightVal;
      steps.push({
        type: 'compare',
        indices: [leftIdx, rightIdx],
        values: [leftVal, rightVal],
        activeRange: [left, right],
        comparisons: 1,
        swaps: 0,
        writes: 0,
        accesses: 0,
        message: pickLeft
          ? `Comparing left value ${leftVal} (pos ${leftIdx}) with right value ${rightVal} (pos ${rightIdx}). Writing ${leftVal} to index ${k}.`
          : `Comparing left value ${leftVal} (pos ${leftIdx}) with right value ${rightVal} (pos ${rightIdx}). Writing ${rightVal} to index ${k}.`,
      });

      const prevValue = arr[k];
      const chosenVal = pickLeft ? leftVal : rightVal;
      arr[k] = chosenVal;
      writes++;
      arrayAccesses += 1;

      steps.push({
        type: 'write',
        indices: [k],
        prevValue,
        newValue: chosenVal,
        activeRange: [left, right],
        comparisons: 0,
        swaps: 0,
        writes: 1,
        accesses: 1,
        message: `Wrote ${chosenVal} to index ${k} while merging [${left}..${right}].`,
      });

      if (pickLeft) {
        i++;
      } else {
        j++;
      }
      k++;
    }

    while (i < leftCopy.length) {
      const prevValue = arr[k];
      const chosenVal = leftCopy[i];
      arr[k] = chosenVal;
      writes++;
      arrayAccesses += 1;

      steps.push({
        type: 'write',
        indices: [k],
        prevValue,
        newValue: chosenVal,
        activeRange: [left, right],
        comparisons: 0,
        swaps: 0,
        writes: 1,
        accesses: 1,
        message: `Copied remaining left-half value ${chosenVal} to index ${k}.`,
      });

      i++;
      k++;
    }

    while (j < rightCopy.length) {
      const prevValue = arr[k];
      const chosenVal = rightCopy[j];
      arr[k] = chosenVal;
      writes++;
      arrayAccesses += 1;

      steps.push({
        type: 'write',
        indices: [k],
        prevValue,
        newValue: chosenVal,
        activeRange: [left, right],
        comparisons: 0,
        swaps: 0,
        writes: 1,
        accesses: 1,
        message: `Copied remaining right-half value ${chosenVal} to index ${k}.`,
      });

      j++;
      k++;
    }

    // Track buffer copy accesses on the first write of the merge conceptually via our explicit counter
    if (left === 0 && right === n - 1) {
      const allIndices = Array.from({ length: n }, (_, index) => index);
      steps.push({
        type: 'markSorted',
        indices: allIndices,
        comparisons: 0,
        swaps: 0,
        writes: 0,
        accesses: 0,
        message: 'Final merge complete — entire array is now sorted.',
      });
    }
  }

  function sort(left, right) {
    if (left >= right) {
      return;
    }

    const mid = Math.floor((left + right) / 2);

    steps.push({
      type: 'range',
      indices: [],
      activeRange: [left, right],
      comparisons: 0,
      swaps: 0,
      writes: 0,
      accesses: 0,
      message: `Dividing range [${left}..${right}] at midpoint ${mid} into [${left}..${mid}] and [${mid + 1}..${right}].`,
    });

    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  // Account for buffer-copy reads in the first range step so totals strictly match step sums
  sort(0, n - 1);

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

  // Keep arrayAccesses equal to sum of step accesses (reads + writes inside merge steps)
  const stepAccessTotal = steps.reduce((sum, step) => sum + step.accesses, 0);
  // Add buffer read count accurately to merge writes' metadata would distort write count; instead
  // record buffer reads inside the "Merging sorted halves" range step below by rebuilding exact counts.
  const exactAccesses = stepAccessTotal;

  // Actually update each "Merging sorted halves" step so step sum matches real buffer copies too
  let runningBufferAccesses = 0;
  for (let idx = 0; idx < steps.length; idx++) {
    const step = steps[idx];
    if (step.type === 'range' && step.message.startsWith('Merging sorted halves')) {
      const [l, r] = step.activeRange;
      const copyReads = r - l + 1;
      step.accesses = copyReads;
      runningBufferAccesses += copyReads;
    }
  }
  arrayAccesses = exactAccesses + runningBufferAccesses;

  steps.push({
    type: 'complete',
    indices: [],
    comparisons: 0,
    swaps: 0,
    writes: 0,
    accesses: 0,
    message: `Merge Sort complete! Sorted ${n} elements with ${comparisons} comparisons and ${writes} writes.`,
  });

  const executionMs = performance.now() - startTime;

  return {
    steps,
    finalArray: arr,
    executionMs,
    totals: { comparisons, swaps: 0, writes, arrayAccesses },
  };
}
