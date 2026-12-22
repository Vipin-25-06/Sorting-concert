# Sorting Concert

**Algorithms in Motion. Data in Harmony.**

Sorting Concert is an interactive sorting algorithm visualizer and Web Audio synthesizer built as a portfolio-grade developer tool. Explore six classic sorting algorithms implemented manually in JavaScript, step forward and backward through every real operation, compare two algorithms side by side on identical input arrays, and hear data sort itself in real time.

> *"Sorting, but make it music."*

---

## Features

- **Six Real Sorting Implementations** — Bubble, Selection, Insertion, Merge, Quick, and Heap Sort written manually in plain JavaScript (never `Array.sort()`).
- **Operation-Driven Visualization Engine** — Algorithms emit reversible event traces (`compare`, `swap`, `write`, `pivot`, `range`, `markSorted`, `complete`). Bars, statistics, explanations, and sound all respond to real recorded operations.
- **Full Playback Controls** — Start, Pause, Resume, Replay, Reset, Shuffle, Generate Random Array, adjustable array size (5–100), and real-time speed control (1–100%).
- **Custom Array Input & Validation** — Supports comma-separated integers including duplicates, sorted/reverse inputs, and negative values (rendered with a true proportional zero baseline).
- **Step-by-Step Educational Mode** — Execute **Next Step**, **Previous Step**, or **Play All** with live plain-English explanations, operation badges, index highlights, and keyboard shortcuts (`Space`, `←`, `→`).
- **Concert Mode (Web Audio API)** — Generates subtle musical tones mapped to element values using a single reused `AudioContext`. Includes mute/unmute, master volume, pentatonic Concert Mode toggle, three sound profiles (`Soft Synth`, `Marimba`, `Crystal`), and a test tone button.
- **Algorithm Race Mode** — Pit any two algorithms against each other on an identical input snapshot with synchronized step playback, separate counters, completion badges, and a head-to-head comparison chart.
- **Performance Analytics** — Live and post-run comparisons, swaps/writes (Merge Sort and Insertion Sort honestly track direct writes with 0 swaps), array accesses, elapsed playback time, and JS execution time with Recharts visualizations.
- **Algorithm Reference Panel** — Automatically updates summary, step-by-step intuition, time/space complexities, stability, and in-place properties for the selected algorithm.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, JavaScript (ES Modules) |
| Styling | Tailwind CSS 3 (dark zinc & purple palette) |
| Animations | CSS Transitions & Framer Motion |
| Icons | Lucide React |
| Audio | Native Web Audio API (no external audio libraries) |
| Charts | Recharts |

---

## Supported Sorting Algorithms

| Algorithm | Best | Average | Worst | Space | Stable | In-Place | Primary Mutation |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | --- |
| **Bubble Sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes | Swaps (early exit) |
| **Selection Sort** | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | No | Yes | Swaps (≤ n − 1) |
| **Insertion Sort** | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes | Direct writes / shifts |
| **Merge Sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | Yes | No | Direct writes / merges |
| **Quick Sort** | `O(n log n)` | `O(n log n)` | `O(n²)` | `O(log n)` | No | Yes | Swaps (Lomuto partition) |
| **Heap Sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(1)` | No | Yes | Swaps (max-heap) |

---

## How the Engines Work

### 1. Operation-Based Visualization Engine

Each algorithm module in `src/algorithms/` takes an input array, clones it, performs the actual sort, and records an ordered array of **reversible delta events**:

- `compare`: records compared indices, values, and explanation message (`+1` comparison).
- `swap`: stores both `prevValues` and `newValues` (`+1` swap, `+4` accesses).
- `write`: stores `prevValue` and `newValue` for shifts and merges (`+1` write).
- `pivot` / `range`: highlights Quick Sort pivots and Merge/Partition subarrays.
- `markSorted` / `complete`: marks indices finalized in their true sorted positions.

`src/utils/stepEngine.js` provides pure `stepForward(state, steps)` and `stepBackward(state, steps)` transitions. Stepping backward restores overwritten values and unmarks only the indices newly added at that step via `addedSortedHistory` — guaranteeing exact undo with minimal memory usage.

### 2. Web Audio API Engine (Concert Mode)

`src/utils/audioEngine.js` manages a **single reused `AudioContext`** initialized strictly after a user gesture.

- Values are normalized against the array's `[min, max]` range and mapped to frequencies.
- In **Pentatonic Concert Mode**, pitches snap to a pentatonic scale (`A3` base) and swaps add a subtle harmonic interval so comparisons and exchanges sound distinct.
- Short attack/decay envelopes prevent audio clicks, and voice capping limits polyphony so rapid playback stays comfortable.

### 3. React Playback Loop

`src/hooks/useSorting.js` uses `setTimeout` scheduling driven by refs (`playbackRef`, `statusRef`, `speedRef`) rather than impure `setState` updaters. Changing the speed slider mid-run adjusts the very next step delay immediately without interrupting or corrupting the sort trace.

---

## Project Structure

```text
sorting-concert/
├── src/
│   ├── algorithms/
│   │   ├── bubbleSort.js
│   │   ├── selectionSort.js
│   │   ├── insertionSort.js
│   │   ├── mergeSort.js
│   │   ├── quickSort.js
│   │   ├── heapSort.js
│   │   └── index.js
│   ├── components/
│   │   ├── AlgorithmInfo.jsx
│   │   ├── AlgorithmRace.jsx
│   │   ├── AudioControls.jsx
│   │   ├── Bar.jsx
│   │   ├── ControlPanel.jsx
│   │   ├── Header.jsx
│   │   ├── PerformanceSummary.jsx
│   │   ├── StatisticsPanel.jsx
│   │   ├── StepControls.jsx
│   │   └── Visualizer.jsx
│   ├── hooks/
│   │   ├── useAudio.js
│   │   └── useSorting.js
│   ├── styles/
│   │   └── index.css
│   ├── utils/
│   │   ├── audioEngine.js
│   │   ├── complexityData.js
│   │   ├── generateArray.js
│   │   ├── stepEngine.js
│   │   └── validateArray.js
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── verifyAlgorithms.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation & Local Development

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Verify Algorithms & Build for Production

```bash
npm run test:algorithms
npm run build
```

`npm run test:algorithms` runs all six sorting implementations across 11 edge-case datasets (random, already sorted, reverse sorted, duplicates, negative numbers, identical values, small arrays, and larger arrays), asserting input immutability, sorted output, multiset preservation, metric sums, and exact forward/backward step replay.

---

## Screenshots

*Add screenshots of your favorite visualizer run, Concert Mode controls, and Algorithm Race results here after capturing them locally.*

---

## Future Improvements

- Additional algorithms (Shell Sort, Counting Sort, Radix Sort, Timsort overview).
- Quick Sort pivot strategy selector (Last Element, First Element, Median-of-Three, Randomized).
- Preset input generators (Nearly Sorted, Reverse Sorted, Few Unique, Sawtooth).
- Exportable operation logs (JSON/CSV) for offline study.
- Side-by-side Audio Concert panning (left/right stereo channels in Race Mode).
