import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/Header.jsx';
import { ControlPanel } from './components/ControlPanel.jsx';
import { Visualizer } from './components/Visualizer.jsx';
import { StatisticsPanel } from './components/StatisticsPanel.jsx';
import { StepControls } from './components/StepControls.jsx';
import { AudioControls } from './components/AudioControls.jsx';
import { AlgorithmInfo } from './components/AlgorithmInfo.jsx';
import { PerformanceSummary } from './components/PerformanceSummary.jsx';
import { AlgorithmRace } from './components/AlgorithmRace.jsx';
import { useSorting, speedToDelayMs } from './hooks/useSorting.js';
import { useAudio } from './hooks/useAudio.js';
import { generateRandomArray, shuffleArray } from './utils/generateArray.js';
import { ALGORITHM_MAP } from './utils/complexityData.js';

const DEFAULT_SIZE = 28;

export default function App() {
  const [activeView, setActiveView] = useState('visualizer');
  const [algorithmId, setAlgorithmId] = useState('quick');
  const [arraySize, setArraySize] = useState(DEFAULT_SIZE);
  const [speed, setSpeed] = useState(55);
  const [seedArray, setSeedArray] = useState(() => generateRandomArray(DEFAULT_SIZE, 8, 98));

  const audio = useAudio();

  const sorting = useSorting({
    initialArray: seedArray,
    algorithmId,
    speed,
    onStep: audio.playStep,
  });

  const activeAlgorithm = ALGORITHM_MAP[algorithmId];

  const handleGenerate = useCallback(() => {
    const fresh = generateRandomArray(arraySize, 8, 98);
    setSeedArray(fresh);
    sorting.reset(fresh);
  }, [arraySize, sorting]);

  const handleShuffle = useCallback(() => {
    const shuffled = shuffleArray(sorting.sourceArray);
    setSeedArray(shuffled);
    sorting.reset(shuffled);
  }, [sorting]);

  const handleArraySizeChange = useCallback(
    (newSize) => {
      setArraySize(newSize);
      const fresh = generateRandomArray(newSize, 8, 98);
      setSeedArray(fresh);
      sorting.reset(fresh);
    },
    [sorting]
  );

  const handleApplyCustomArray = useCallback(
    (values) => {
      setArraySize(values.length);
      setSeedArray(values);
      sorting.reset(values);
    },
    [sorting]
  );

  const handleReset = useCallback(() => {
    sorting.reset(sorting.sourceArray);
  }, [sorting]);

  const handleUpdateSharedFromRace = useCallback(
    (nextArr) => {
      setSeedArray(nextArr);
      setArraySize(nextArr.length);
      sorting.reset(nextArr);
    },
    [sorting]
  );

  // Keyboard shortcuts for smooth interview demos
  useEffect(() => {
    if (activeView !== 'visualizer') return undefined;

    const handleKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (event.code === 'Space') {
        event.preventDefault();
        sorting.togglePlayPause();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        sorting.nextStep();
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        sorting.prevStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, sorting]);

  return (
    <div className="min-h-screen bg-canvas text-text-primary flex flex-col">
      <Header
        status={sorting.status}
        soundEnabled={audio.soundEnabled}
        onToggleSound={audio.toggleSound}
        activeView={activeView}
        onChangeView={setActiveView}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {activeView === 'visualizer' ? (
          <>
            {/* Compact Introduction */}
            <section className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-light">
                  Sorting, but make it music.
                </p>
                <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
                  SORTING CONCERT
                </h1>
              </div>
              <p className="max-w-md text-sm text-text-secondary sm:text-right">
                Inspect real algorithm operations, step backward and forward through every move, and
                hear data find harmony via Web Audio.
              </p>
            </section>

            {/* Control Panel */}
            <ControlPanel
              algorithmId={algorithmId}
              onAlgorithmChange={setAlgorithmId}
              arraySize={arraySize}
              onArraySizeChange={handleArraySizeChange}
              speed={speed}
              onSpeedChange={setSpeed}
              status={sorting.status}
              onStart={sorting.start}
              onPause={sorting.pause}
              onReset={handleReset}
              onGenerate={handleGenerate}
              onShuffle={handleShuffle}
              onApplyCustomArray={handleApplyCustomArray}
            />

            {/* Primary Stage */}
            <Visualizer
              array={sorting.playback.array}
              activeIndices={sorting.playback.activeIndices}
              activeType={sorting.playback.activeType}
              pivotIndex={sorting.playback.pivotIndex}
              minIndex={sorting.playback.minIndex}
              activeRange={sorting.playback.activeRange}
              sortedIndices={sorting.playback.sortedIndices}
              completed={sorting.playback.completed}
              algorithmName={activeAlgorithm?.name}
              transitionMs={speedToDelayMs(speed)}
            />

            {/* Live Statistics */}
            <StatisticsPanel
              metrics={sorting.playback.metrics}
              elapsedMs={sorting.elapsedMs}
              algorithmName={activeAlgorithm?.shortName || activeAlgorithm?.name}
              status={sorting.status}
              mutationType={activeAlgorithm?.mutationType}
            />

            {/* Completed Performance Summary */}
            {sorting.runSummary && <PerformanceSummary summary={sorting.runSummary} />}

            {/* Step-by-Step + Audio Controls */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <StepControls
                  playback={sorting.playback}
                  totalSteps={sorting.totalSteps}
                  status={sorting.status}
                  onPrevStep={sorting.prevStep}
                  onNextStep={sorting.nextStep}
                  onPlayAll={sorting.start}
                />
              </div>
              <div className="lg:col-span-4">
                <AudioControls
                  soundEnabled={audio.soundEnabled}
                  onToggleSound={audio.toggleSound}
                  volume={audio.volume}
                  onVolumeChange={audio.setVolume}
                  concertMode={audio.concertMode}
                  onToggleConcertMode={() => audio.setConcertMode((prev) => !prev)}
                  soundProfile={audio.soundProfile}
                  onProfileChange={audio.setSoundProfile}
                  onPreviewTone={audio.previewTone}
                />
              </div>
            </div>

            {/* Algorithm Information */}
            <AlgorithmInfo algorithm={activeAlgorithm} />
          </>
        ) : (
          <AlgorithmRace
            sharedInitialArray={seedArray}
            onUpdateSharedArray={handleUpdateSharedFromRace}
            onStep={audio.playStep}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-line bg-card/40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-text-secondary sm:px-6">
          <span>
            <strong className="text-text-primary">Sorting Concert</strong> — Algorithms in Motion.
            Data in Harmony.
          </span>
          <span className="font-mono text-[11px] text-zinc-500">
            React · Tailwind CSS · Web Audio API · Manual JS Algorithms
          </span>
        </div>
      </footer>
    </div>
  );
}
