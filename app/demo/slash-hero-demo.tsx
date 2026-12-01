import SlashAvatar from '../portfolio-components/SlashAvatar'

export function SlashHeroDemo() {
  return (
    <div className="border-border bg-surface/40 flex items-center gap-5 rounded-2xl border p-5 sm:p-7">
      <SlashAvatar
        className="bg-surface ring-border/70 relative size-28 shrink-0 rounded-2xl shadow-lg ring-1 shadow-neutral-950/20 sm:size-36"
        src="https://ui.istmx.xyz/assets/devs/aryan.jpg"
        alt="Aryan's profile portrait"
        sizes="(max-width: 640px) 112px, 144px"
        priority
      />
      <div className="min-w-0">
        <p className="text-foreground font-display text-lg font-semibold">Aryan</p>
        <p className="text-muted text-sm">@istmX</p>
        <p className="text-muted mt-2 text-xs">The blade sweeps through; blossoms scatter.</p>
      </div>
    </div>
  )
}
