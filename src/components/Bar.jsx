export function Bar({
  value,
  index,
  barState,
  heightPercent,
  isNegativeMode,
  isNegative,
  zeroLinePercent,
  showValue,
  barGapClass,
  transitionMs,
}) {
  let colorClass = 'bg-accent hover:bg-accent-light';
  if (barState === 'sorted') {
    colorClass = 'bg-status-sorted';
  } else if (barState === 'swap' || barState === 'write') {
    colorClass = 'bg-status-swap';
  } else if (barState === 'compare') {
    colorClass = 'bg-status-compare';
  } else if (barState === 'pivot') {
    colorClass = 'bg-accent-light ring-1 ring-text-primary/80';
  } else if (barState === 'min') {
    colorClass = 'bg-fuchsia-400';
  } else if (barState === 'inactive') {
    colorClass = 'bg-accent/35';
  }

  const label = `Index ${index}: ${value}`;

  if (isNegativeMode) {
    const safeHeight = Math.max(2, heightPercent);
    const positionStyle = isNegative
      ? {
          top: `${zeroLinePercent}%`,
          height: `${safeHeight}%`,
          transitionDuration: `${transitionMs}ms`,
        }
      : {
          bottom: `${100 - zeroLinePercent}%`,
          height: `${safeHeight}%`,
          transitionDuration: `${transitionMs}ms`,
        };

    return (
      <div
        className={`relative flex-1 h-full min-w-[2px] ${barGapClass}`}
        role="img"
        aria-label={label}
        title={label}
      >
        <div
          style={positionStyle}
          className={`absolute left-0 right-0 transition-[height,background-color] ease-out ${
            isNegative ? 'rounded-b-sm opacity-90' : 'rounded-t-sm'
          } ${colorClass}`}
        >
          {showValue && (
            <span
              className={`absolute left-1/2 -translate-x-1/2 font-mono text-[10px] font-medium leading-none text-text-secondary select-none ${
                isNegative ? 'top-full mt-1' : 'bottom-full mb-1'
              }`}
            >
              {value}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-1 h-full min-w-[2px] flex-col items-center justify-end ${barGapClass}`}
      role="img"
      aria-label={label}
      title={label}
    >
      {showValue && (
        <span className="mb-1 font-mono text-[10px] font-medium leading-none text-text-secondary select-none">
          {value}
        </span>
      )}
      <div
        style={{
          height: `${Math.max(2, heightPercent)}%`,
          transitionDuration: `${transitionMs}ms`,
        }}
        className={`w-full rounded-t-[4px] transition-[height,background-color] ease-out ${colorClass}`}
      />
    </div>
  );
}
