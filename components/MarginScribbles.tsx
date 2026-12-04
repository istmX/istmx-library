import Scribble from './Scribble'
import { SCRIBBLES, type ScribbleSection } from './scribbles'

export default function MarginScribbles({
  section,
}: {
  section: ScribbleSection
}) {
  const items = SCRIBBLES[section]
  if (!items || items.length === 0) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-visible select-none lg:block"
    >
      {items.map((item, index) => {
        const offsetExpr = `clamp(16px, calc(${item.gutterX} * (50vw - 390px)), 240px)`

        return (
          <div
            key={item.id}
            style={{
              top: `calc(${item.top} + ${item.yJitter}px)`,
              ...(item.side === 'left'
                ? { right: `calc(100% + ${offsetExpr})` }
                : { left: `calc(100% + ${offsetExpr})` }),
            }}
            className="absolute"
          >
            <Scribble
              item={item}
              order={index}
              animateOnMount={section === 'hero'}
            />
          </div>
        )
      })}
    </div>
  )
}
