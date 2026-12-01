import KatanaBlossomAvatar from '../portfolio-components/KatanaBlossomAvatar'
import Navbar from '../portfolio-components/Navbar'


export const metadata = {
  title: 'Demo – Drop zone & Prompt Omnibar',
  robots: 'noindex, nofollow',
}

export default function DemoPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center gap-12 px-4 py-8">
        <KatanaBlossomAvatar
          size={320}
          katana={{
            type: 'wakizashi',
            bladeColor: '#fff',
            glowColor: '#333',
            glow: 0.8,
          }}
          flowers={{ variant: 'camellia' }}
          autoSliceEvery={4500}
          trigger="hover"
        />

      </main>
    </div>
  )
}
