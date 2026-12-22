export type InputMode = 'image' | 'text' | 'emoji';

export type IconShape = 'square' | 'rounded' | 'circle' | 'squircle';

export type BackgroundMode = 'transparent' | 'solid' | 'gradient';

export type EnvBadge = 'none' | 'DEV' | 'STG' | 'BETA';

export type SnippetFramework = 'html' | 'nextjs' | 'astro';

export type DarkModeStrategy = 'invert' | 'custom';

export interface GradientPreset {
  id: string;
  label: string;
  type: 'linear' | 'radial';
  angle?: number;
  stops: { offset: number; color: string }[];
}

export interface FontOption {
  id: string;
  label: string;
  cssFamily: string;
}

export interface EmojiItem {
  char: string;
  name: string;
  keywords: string[];
}

export interface FaviconConfig {
  mode: InputMode;
  imageDataUrl: string | null;
  imageName: string | null;
  isSvgImage: boolean;

  // Text / Monogram
  text: string;
  fontFamily: string;
  fontWeight: number;
  fontSize: number; // 30 - 110 (%)
  letterSpacing: number; // -8 to 20 (em * 100)
  textColor: string;

  // Emoji
  emoji: string;

  // Shape & Mask
  shape: IconShape;
  borderRadius: number; // 0 - 50 (%)

  // Background
  bgMode: BackgroundMode;
  bgColor: string;
  gradientId: string;

  // Transform
  padding: number; // 0 - 40 (%)
  offsetX: number; // -30 to 30 (%)
  offsetY: number; // -30 to 30 (%)
  rotation: number; // -180 to 180 (deg)

  // Adaptive Dark Mode SVG
  darkModeAdaptive: boolean;
  darkModeStrategy: DarkModeStrategy;
  darkModeCustomBg: string;
  darkModeCustomFg: string;

  // Environment Badge
  envBadge: EnvBadge;

  // Metadata & Manifest
  pageTitle: string;
  domainUrl: string;
  appName: string;
  shortName: string;
  themeColor: string;
  manifestBgColor: string;
  cacheBust: boolean;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'lime-obsidian',
    label: 'Obsidian Lime',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#1C1E21' },
      { offset: 1, color: '#090A0B' },
    ],
  },
  {
    id: 'cobalt-night',
    label: 'Cobalt Night',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#1E3A8A' },
      { offset: 1, color: '#0F172A' },
    ],
  },
  {
    id: 'emerald-depth',
    label: 'Emerald Depth',
    type: 'linear',
    angle: 145,
    stops: [
      { offset: 0, color: '#065F46' },
      { offset: 1, color: '#064E3B' },
    ],
  },
  {
    id: 'crimson-flare',
    label: 'Crimson Flare',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#DC2626' },
      { offset: 1, color: '#7F1D1D' },
    ],
  },
  {
    id: 'amber-ember',
    label: 'Amber Ember',
    type: 'linear',
    angle: 135,
    stops: [
      { offset: 0, color: '#F59E0B' },
      { offset: 1, color: '#B45309' },
    ],
  },
  {
    id: 'frost-radial',
    label: 'Arctic Radial',
    type: 'radial',
    stops: [
      { offset: 0, color: '#B4CDFF' },
      { offset: 1, color: '#2563EB' },
    ],
  },
];

export const FONT_OPTIONS: FontOption[] = [
  { id: 'Space Grotesk', label: 'Space Grotesk', cssFamily: '"Space Grotesk", sans-serif' },
  { id: 'Inter', label: 'Inter', cssFamily: '"Inter", sans-serif' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono', cssFamily: '"JetBrains Mono", monospace' },
  { id: 'Georgia', label: 'Editorial Serif', cssFamily: 'Georgia, "Times New Roman", serif' },
  { id: 'system-ui', label: 'System Sans', cssFamily: 'system-ui, -apple-system, sans-serif' },
];

export const SOLID_SWATCHES = [
  '#0F1113',
  '#1C1E21',
  '#FFFFFF',
  '#D1FE17',
  '#B4CDFF',
  '#2563EB',
  '#10B981',
  '#EF4444',
  '#F59E0B',
];

export const EMOJI_CATALOG: EmojiItem[] = [
  { char: '⚡', name: 'Lightning', keywords: ['zap', 'fast', 'bolt', 'energy', 'speed'] },
  { char: '🚀', name: 'Rocket', keywords: ['launch', 'ship', 'startup', 'space'] },
  { char: '🔥', name: 'Fire', keywords: ['hot', 'flame', 'lit', 'spark'] },
  { char: '✨', name: 'Sparkles', keywords: ['magic', 'shine', 'stars', 'clean'] },
  { char: '💎', name: 'Gem', keywords: ['diamond', 'ruby', 'crystal', 'pro'] },
  { char: '🛠️', name: 'Tools', keywords: ['build', 'wrench', 'dev', 'utility'] },
  { char: '⚙️', name: 'Gear', keywords: ['settings', 'config', 'engine', 'system'] },
  { char: '📦', name: 'Package', keywords: ['box', 'npm', 'deploy', 'bundle'] },
  { char: '🧩', name: 'Puzzle', keywords: ['plugin', 'extension', 'module'] },
  { char: '🎯', name: 'Target', keywords: ['goal', 'focus', 'precision', 'dart'] },
  { char: '🔮', name: 'Orb', keywords: ['crystal', 'future', 'vision'] },
  { char: '🛡️', name: 'Shield', keywords: ['security', 'auth', 'protect', 'guard'] },
  { char: '🔐', name: 'Lock', keywords: ['privacy', 'crypto', 'key', 'secure'] },
  { char: '🌐', name: 'Globe', keywords: ['web', 'world', 'internet', 'network'] },
  { char: '💻', name: 'Laptop', keywords: ['code', 'computer', 'mac', 'dev'] },
  { char: '🖥️', name: 'Desktop', keywords: ['screen', 'monitor', 'app'] },
  { char: '📱', name: 'Phone', keywords: ['mobile', 'ios', 'android'] },
  { char: '📡', name: 'Satellite', keywords: ['signal', 'api', 'stream', 'radar'] },
  { char: '🧪', name: 'Lab', keywords: ['test', 'experiment', 'beta', 'science'] },
  { char: '🔬', name: 'Microscope', keywords: ['inspect', 'research', 'debug'] },
  { char: '📐', name: 'Ruler', keywords: ['design', 'measure', 'grid', 'pixel'] },
  { char: '🎨', name: 'Palette', keywords: ['art', 'color', 'paint', 'studio'] },
  { char: '✏️', name: 'Pencil', keywords: ['edit', 'write', 'draw', 'notes'] },
  { char: '📁', name: 'Folder', keywords: ['files', 'directory', 'docs'] },
  { char: '📄', name: 'Document', keywords: ['page', 'markdown', 'text'] },
  { char: '📊', name: 'Chart', keywords: ['analytics', 'metrics', 'data', 'stats'] },
  { char: '📈', name: 'Growth', keywords: ['up', 'trend', 'revenue', 'stock'] },
  { char: '💡', name: 'Bulb', keywords: ['idea', 'light', 'tip', 'smart'] },
  { char: '⏱️', name: 'Timer', keywords: ['clock', 'fast', 'benchmark', 'time'] },
  { char: '🧭', name: 'Compass', keywords: ['explore', 'navigate', 'safari'] },
  { char: '🌊', name: 'Wave', keywords: ['ocean', 'flow', 'water'] },
  { char: '🌿', name: 'Leaf', keywords: ['eco', 'green', 'nature', 'fresh'] },
  { char: '☀️', name: 'Sun', keywords: ['light', 'bright', 'day'] },
  { char: '🌙', name: 'Moon', keywords: ['dark', 'night', 'sleep'] },
  { char: '⭐', name: 'Star', keywords: ['favorite', 'rating', 'github'] },
  { char: '❤️', name: 'Heart', keywords: ['love', 'health', 'like'] },
  { char: '🎵', name: 'Music', keywords: ['audio', 'sound', 'note'] },
  { char: '🎧', name: 'Headphones', keywords: ['podcast', 'listen', 'studio'] },
  { char: '📷', name: 'Camera', keywords: ['photo', 'lens', 'capture'] },
  { char: '🎬', name: 'Clapper', keywords: ['video', 'film', 'media'] },
  { char: '🎮', name: 'Gamepad', keywords: ['game', 'play', 'controller'] },
  { char: '🏆', name: 'Trophy', keywords: ['win', 'award', 'best'] },
  { char: '☕', name: 'Coffee', keywords: ['cafe', 'java', 'morning', 'break'] },
  { char: '🍕', name: 'Pizza', keywords: ['food', 'slice', 'party'] },
  { char: '🦊', name: 'Fox', keywords: ['animal', 'firefox', 'clever'] },
  { char: '🦉', name: 'Owl', keywords: ['wise', 'night', 'bird'] },
  { char: '🐙', name: 'Octopus', keywords: ['sea', 'git', 'tentacles'] },
  { char: '🦄', name: 'Unicorn', keywords: ['startup', 'magic', 'rare'] },
];

// Crisp official iF bitmap SVG mark used as the default zero-upload Demo Icon
export const DEMO_SVG_RAW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <g transform="translate(9 10) scale(2)">
    <path fill="#000000" transform="translate(1.5 1.5)" d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"/>
    <path fill="#000000" transform="translate(0.75 0.75)" d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"/>
    <path fill="#D1FE17" d="M0 0H3V3H0ZM0 5H3V13H0ZM7 0H14V3H8V5H12V8H8V13H5V2H6V1H7Z"/>
  </g>
</svg>`;

export const DEMO_SVG_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(DEMO_SVG_RAW)}`;

export const DEFAULT_DEMO_CONFIG: FaviconConfig = {
  mode: 'image',
  imageDataUrl: DEMO_SVG_DATA_URL,
  imageName: 'instantfavicon-mark.svg',
  isSvgImage: true,

  text: 'IF',
  fontFamily: 'Space Grotesk',
  fontWeight: 700,
  fontSize: 64,
  letterSpacing: -3,
  textColor: '#D1FE17',

  emoji: '⚡',

  shape: 'squircle',
  borderRadius: 22,

  bgMode: 'solid',
  bgColor: '#16181B',
  gradientId: 'lime-obsidian',

  padding: 16,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,

  darkModeAdaptive: false,
  darkModeStrategy: 'invert',
  darkModeCustomBg: '#FFFFFF',
  darkModeCustomFg: '#0F1113',

  envBadge: 'none',

  pageTitle: 'InstantFavicon — Ship Icons Fast',
  domainUrl: 'instantfavicon.dev',
  appName: 'InstantFavicon',
  shortName: 'Favicon',
  themeColor: '#0F1113',
  manifestBgColor: '#000000',
  cacheBust: false,
};
