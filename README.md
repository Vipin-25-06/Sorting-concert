# Sorting Concert 🎵

### Algorithms in Motion. Data in Harmony.

Sorting Concert is an interactive sorting algorithm visualizer that combines algorithms, animations, and sound.

You can watch how different sorting algorithms work, control them step by step, move backward through their operations, and compare two algorithms using Race Mode. It also uses the Web Audio API to generate sounds while sorting takes place.

I built this project to explore sorting algorithms in a more interactive way and experiment with how algorithms, visualization, and audio can work together.

## Features

- **6 Sorting Algorithms:** Bubble, Selection, Insertion, Merge, Quick, and Heap Sort, implemented manually without using JavaScript's built-in `Array.sort()`.
- **Step-by-Step Execution:** Move forward or backward through individual sorting operations.
- **Algorithm Race:** Compare two algorithms running on the same initial array.
- **Concert Mode:** Generate sounds based on element values and sorting operations using the Web Audio API.
- **Playback Controls:** Start, pause, resume, replay, reset, and shuffle.
- **Custom Array Input:** Enter your own numbers, including duplicates and negative values.
- **Speed Control:** Adjust animation speed while sorting is running.
- **Performance Statistics:** Track comparisons, swaps, writes, array accesses, and execution time.
- **Algorithm Information:** View time complexity, space complexity, stability, and in-place properties.
- **Sound Profiles:** Choose between Soft Synth, Marimba, and Crystal.
- **Pentatonic Mode:** Map generated tones to a pentatonic musical scale.

## Supported Algorithms

| Algorithm | Best | Average | Worst | Space | Stable |
|---|---|---|---|---|---|
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n)* | No |
| Heap Sort | O(n log n) | O(n log n) | O(n log n) | O(1) | No |

*Quick Sort uses O(log n) average auxiliary stack space and can use O(n) in the worst case.*

## How It Works

### 1. Sorting Operations

Each sorting algorithm is implemented in a separate JavaScript file.

Instead of directly updating the visualization during sorting, the algorithms record operations in a trace.

The main operations include:

- `compare` – compares two elements.
- `swap` – exchanges two elements.
- `write` – updates an array position.
- `pivot` – highlights the current pivot.
- `range` – highlights the current working section.
- `markSorted` – marks elements in their final positions.
- `complete` – indicates that sorting has finished.

The visualization reads these operations to update the bars, highlights, and statistics.

### 2. Forward and Backward Steps

The `stepEngine.js` file handles moving through recorded operations.

It supports both forward and backward execution. Previous values are stored so that changes can be reversed and the earlier array state can be restored.

This allows individual sorting operations to be inspected instead of only watching the complete animation.

### 3. Sound System

Concert Mode uses the browser's native Web Audio API.

- Element values are mapped to different frequencies.
- Pentatonic Mode maps tones to a musical scale.
- Different sorting operations can produce different sounds.
- Volume and sound profiles can be adjusted.
- A single AudioContext is reused during playback.

No external audio library is used for sound generation.

### 4. Playback System

The `useSorting.js` custom React hook manages the sorting playback.

It handles playback speed, pause and resume, step execution, and sorting state.

The speed can also be adjusted while an animation is running without restarting the sorting process.

## Algorithm Race Mode

Race Mode lets you select any two supported sorting algorithms and run them on identical input arrays.

Each algorithm maintains its own operation trace, progress, and statistics.

The results section provides a comparison of:

- Total recorded operations.
- Number of comparisons.
- Swaps and writes.
- Array accesses.
- JavaScript execution time.

This makes it easier to understand how different algorithms behave on the same input.

## Tech Stack

| Technology | Purpose |
|---|---|
| React 18 | User interface |
| JavaScript | Sorting algorithms and application logic |
| Vite 6 | Development and build tool |
| Tailwind CSS 3 | Styling |
| Framer Motion | Animations |
| Lucide React | Icons |
| Web Audio API | Sound generation |
| Recharts | Performance charts |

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

## Getting Started

### Requirements

- Node.js 18 or later
- npm 9 or later

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Vipin-25-06/Sorting-concert.git
```

**2. Navigate to the project folder**

```bash
cd Sorting-concert
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

Open the local URL provided by Vite, usually `http://localhost:5173`.

### Running Tests

The project includes a script to verify the sorting implementations.

```bash
npm run test:algorithms
```

The tests cover different input cases, including:

- Random arrays.
- Already sorted arrays.
- Reverse sorted arrays.
- Duplicate values.
- Negative numbers.
- Arrays containing identical values.
- Small and larger arrays.

They also check sorting correctness, input immutability, preservation of array elements, metric calculations, and forward/backward step execution.

### Production Build

```bash
npm run build
```

## Future Improvements

Some features I would like to explore in future updates:

- Adding Shell Sort, Counting Sort, and Radix Sort.
- Different pivot selection methods for Quick Sort.
- More array generation options.
- Exporting sorting operations as JSON or CSV.
- Adding stereo sound separation for both algorithms in Race Mode.

---

**Sorting Concert** — A small experiment combining data structures, algorithms, visualization, and sound.
