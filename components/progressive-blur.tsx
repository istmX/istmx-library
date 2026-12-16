export default function ProgressiveBlur() {
  const layers = [
    { blur: '1px', mask: 'linear-gradient(to bottom, transparent 0%, black 25%, black 100%)' },
    { blur: '2px', mask: 'linear-gradient(to bottom, transparent 20%, black 45%, black 100%)' },
    { blur: '4px', mask: 'linear-gradient(to bottom, transparent 40%, black 65%, black 100%)' },
    { blur: '8px', mask: 'linear-gradient(to bottom, transparent 60%, black 85%, black 100%)' },
    { blur: '12px', mask: 'linear-gradient(to bottom, transparent 78%, black 100%)' },
  ] as const

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-20 select-none"
    >
      {layers.map((layer) => (
        <div
          key={layer.blur}
          className="absolute inset-0"
          style={{
            backdropFilter: `blur(${layer.blur})`,
            WebkitBackdropFilter: `blur(${layer.blur})`,
            maskImage: layer.mask,
            WebkitMaskImage: layer.mask,
          }}
        />
      ))}
      <div className="from-background/70 via-background/25 absolute inset-0 bg-gradient-to-t to-transparent" />
    </div>
  )
}
