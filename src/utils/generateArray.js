/**
 * Generates an array of random integers between min and max (inclusive).
 */
export function generateRandomArray(size, min = 5, max = 100) {
  const safeSize = Math.max(1, Math.min(100, Math.floor(size)));
  const result = [];

  for (let i = 0; i < safeSize; i++) {
    const value = Math.floor(Math.random() * (max - min + 1)) + min;
    result.push(value);
  }

  return result;
}

/**
 * Returns a shuffled copy of the given array using the Fisher-Yates algorithm.
 */
export function shuffleArray(array) {
  const copy = [...array];

  for (let i = copy.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[randomIndex];
    copy[randomIndex] = temp;
  }

  return copy;
}
