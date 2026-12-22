export const ALGORITHM_LIST = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    shortName: 'Bubble',
    category: 'Exchange',
    summary:
      'Repeatedly steps through the list, comparing adjacent elements and swapping them whenever they are in the wrong order.',
    howItWorks: [
      'Start at index 0 and compare each pair of neighboring values.',
      'If the left value is greater than the right value, swap them so larger values drift toward the end.',
      'After each full pass, the largest unsorted element settles into its final position.',
      'If a complete pass finishes with zero swaps, the array is already sorted and we stop early.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
    },
    stable: true,
    inPlace: true,
    mutationType: 'swaps',
    beginnerNote:
      'Think of heavier bubbles sinking or lighter ones rising — each pass locks one more value into place at the right edge.',
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    shortName: 'Selection',
    category: 'Selection',
    summary:
      'Divides the array into sorted and unsorted regions, scanning the unsorted part to select the smallest value and place it next.',
    howItWorks: [
      'Assume the first unsorted index holds the minimum value.',
      'Scan every remaining unsorted element to find the true minimum index.',
      'Swap the minimum element with the first unsorted position (at most one swap per pass).',
      'Expand the sorted boundary by one and repeat until one element remains.',
    ],
    complexity: {
      best: 'O(n²)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
    },
    stable: false,
    inPlace: true,
    mutationType: 'swaps',
    beginnerNote:
      'Selection Sort does the minimum possible number of swaps (at most n − 1), though it still scans the entire remaining array every pass.',
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    shortName: 'Insertion',
    category: 'Insertion',
    summary:
      'Builds the sorted portion one element at a time by shifting larger items rightward and inserting the current key into its gap.',
    howItWorks: [
      'Treat index 0 as a trivially sorted section of length 1.',
      'Pick the next element as the key and compare it backward against the sorted prefix.',
      'Shift every element larger than the key one position to the right.',
      'Insert the key into the opened slot and advance to the next index.',
    ],
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      space: 'O(1)',
    },
    stable: true,
    inPlace: true,
    mutationType: 'writes',
    beginnerNote:
      'Works just like sorting playing cards in your hand — you pick one card at a time and slide it into the right spot among the cards you already sorted.',
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    shortName: 'Merge',
    category: 'Divide & Conquer',
    summary:
      'Recursively splits the array into halves until single elements remain, then merges sorted halves back together in order.',
    howItWorks: [
      'Split the active subarray at its midpoint into left and right halves.',
      'Recursively sort both halves until each subarray has length 1.',
      'Compare the front elements of both temporary halves and write the smaller value back into the array.',
      'Copy any leftover elements from either half directly into the merged region.',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
    },
    stable: true,
    inPlace: false,
    mutationType: 'writes',
    beginnerNote:
      'Merge Sort guarantees O(n log n) performance even on worst-case inputs, trading extra memory for predictable speed and stability.',
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    shortName: 'Quick',
    category: 'Divide & Conquer',
    summary:
      'Selects a pivot element, partitions the array so smaller values sit to its left and larger values to its right, then sorts both sides.',
    howItWorks: [
      'Pick the last element of the current subarray as the pivot (Lomuto partition).',
      'Scan from left to right, swapping any element less than or equal to the pivot into the left partition.',
      'Place the pivot immediately after the smaller region — that pivot is now in its final sorted index.',
      'Recursively repeat on the left and right partitions.',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      space: 'O(log n)',
    },
    stable: false,
    inPlace: true,
    mutationType: 'swaps',
    beginnerNote:
      'Very fast in practice because partitioning happens in-place with great cache locality. Its worst case occurs when pivots split the array very unevenly.',
  },
  {
    id: 'heap',
    name: 'Heap Sort',
    shortName: 'Heap',
    category: 'Selection / Heap',
    summary:
      'Organizes the array into a binary max-heap so the largest value is always at index 0, then repeatedly extracts it to the sorted tail.',
    howItWorks: [
      'Build a max-heap in-place by sifting parent nodes downward from the middle of the array to index 0.',
      'Swap the root (largest element) with the last element of the unsorted heap.',
      'Lock that element as sorted and shrink the heap size by one.',
      'Restore the max-heap property at the root and repeat until the heap has one item left.',
    ],
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(1)',
    },
    stable: false,
    inPlace: true,
    mutationType: 'swaps',
    beginnerNote:
      'Heap Sort treats a plain array as a binary tree where index i has children at 2i + 1 and 2i + 2 — giving O(n log n) worst-case time with O(1) extra space.',
  },
];

export const ALGORITHM_MAP = Object.fromEntries(
  ALGORITHM_LIST.map((item) => [item.id, item])
);
