import { bubbleSort } from './bubbleSort.js';
import { selectionSort } from './selectionSort.js';
import { insertionSort } from './insertionSort.js';
import { mergeSort } from './mergeSort.js';
import { quickSort } from './quickSort.js';
import { heapSort } from './heapSort.js';

export const ALGORITHM_RUNNERS = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
};

export function runAlgorithm(algorithmId, inputArray) {
  const runner = ALGORITHM_RUNNERS[algorithmId];
  if (!runner) {
    throw new Error(`Unknown sorting algorithm: "${algorithmId}"`);
  }
  return runner(inputArray);
}
