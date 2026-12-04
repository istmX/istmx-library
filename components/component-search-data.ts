import { UI_LIBRARY_URL } from './site'

export const TOTAL_LIBRARY_COMPONENTS = 99

export const COMPONENT_SEARCH_ITEMS = [
  {
    name: 'AI Chat Input',
    slug: 'ai-chat-input',
    href: `${UI_LIBRARY_URL}/components?item=ai-chat-input`,
    category: 'Inputs',
    description:
      'Prompt composer with attachments, model selector, and keyboard submit.',
  },
  {
    name: 'Image Marquee',
    slug: 'image-marquee',
    href: `${UI_LIBRARY_URL}/components?item=image-marquee`,
    category: 'Display',
    description:
      'Seamless infinite right-to-left image marquee with pause-on-hover and edge fade.',
  },
  {
    name: 'Image Disclosure',
    slug: 'image-disclosure',
    href: `${UI_LIBRARY_URL}/components?item=image-disclosure`,
    category: 'Display',
    description:
      'Image card with a bottom sheet that lifts smoothly on click while blurring the backdrop media.',
  },
  {
    name: 'Fan Deck',
    slug: 'fan-deck',
    href: `${UI_LIBRARY_URL}/components?item=fan-deck`,
    category: 'Display',
    description:
      'Overlapping fanned card stack that parts smoothly on hover or selection.',
  },
  {
    name: 'Coverflow Carousel',
    slug: 'coverflow-carousel',
    href: `${UI_LIBRARY_URL}/components?item=coverflow-carousel`,
    category: 'Display',
    description:
      '3D perspective coverflow media carousel with spring drag and keyboard support.',
  },
  {
    name: 'File Tree',
    slug: 'file-tree',
    href: `${UI_LIBRARY_URL}/components?item=file-tree`,
    category: 'Core',
    description:
      'Interactive collapsible directory and file tree with keyboard navigation.',
  },
  {
    name: 'Selection Toolbar',
    slug: 'selection-toolbar',
    href: `${UI_LIBRARY_URL}/components?item=selection-toolbar`,
    category: 'Core',
    description:
      'Floating contextual action bar anchored to selected items.',
  },
  {
    name: 'Snap Deck',
    slug: 'snap-deck',
    href: `${UI_LIBRARY_URL}/components?item=snap-deck`,
    category: 'Display',
    description:
      'Draggable card deck with crisp snap physics and gesture dismissal.',
  },
  {
    name: 'Animated Text',
    slug: 'animated-text',
    href: `${UI_LIBRARY_URL}/components?item=animated-text`,
    category: 'Display',
    description:
      'Animated phrase cycling with configurable blur, shimmer, fade, slide, and wave effects.',
  },
  {
    name: 'Pixel Cat',
    slug: 'pixel-cat',
    href: `${UI_LIBRARY_URL}/components?item=pixel-cat`,
    category: 'Interaction',
    description:
      'Interactive pixel-art cat companion that reacts to cursor movement and clicks.',
  },
  {
    name: 'Video Shader',
    slug: 'video-shader',
    href: `${UI_LIBRARY_URL}/components?item=video-shader`,
    category: 'Shader',
    description:
      'Real-time WebGL shader effects layered over video playback.',
  },
  {
    name: 'Luminous Wave Grid',
    slug: 'luminous-wave-grid',
    href: `${UI_LIBRARY_URL}/components?item=luminous-wave-grid`,
    category: 'Shader',
    description:
      'Interactive luminous wave grid responding to cursor movement.',
  },
  {
    name: 'Silk Fold Field',
    slug: 'silk-fold-field',
    href: `${UI_LIBRARY_URL}/components?item=silk-fold-field`,
    category: 'Shader',
    description:
      'Flowing silk-fold shader surface with subtle pointer distortion.',
  },
  {
    name: 'Pixel Dither Field',
    slug: 'pixel-dither-field',
    href: `${UI_LIBRARY_URL}/components?item=pixel-dither-field`,
    category: 'Interaction',
    description:
      'Interactive Bayer 4x4 ordered-dither canvas field with cobalt and monochrome tones.',
  },
  {
    name: 'Guided Gallery',
    slug: 'guided-gallery',
    href: `${UI_LIBRARY_URL}/components?item=guided-gallery`,
    category: 'Interaction',
    description:
      'WebGL-powered interactive gallery with liquid displacement and focal-aware crops.',
  },
  {
    name: 'Morph Slider',
    slug: 'morph-slider',
    href: `${UI_LIBRARY_URL}/components?item=morph-slider`,
    category: 'Interaction',
    description:
      'Smooth morphing image and content slider with tactile transitions.',
  },
  {
    name: 'Aquarium Prompt',
    slug: 'aquarium-prompt',
    href: `${UI_LIBRARY_URL}/components?item=aquarium-prompt`,
    category: 'Interaction',
    description:
      'Canvas pixel-art aquarium with schooling Boids fish, water caustics, and thought bubbles around a prompt input.',
  },
  {
    name: 'Wordmark Ripple Matrix',
    slug: 'wordmark-ripple-matrix',
    href: `${UI_LIBRARY_URL}/components?item=wordmark-ripple-matrix`,
    category: 'Interaction',
    description:
      'Interactive dot-matrix wordmark with cursor-driven ripple physics.',
  },
] as const

export const SITE_SEARCH_ITEMS = COMPONENT_SEARCH_ITEMS
