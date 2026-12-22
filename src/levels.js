export const levels = [
  {
    path: '/about',
    number: 1,
    section: 'About',
    icon: '✨',
    name: 'Sakura Garden',
    accent: '#f9a8d4',
  },
  {
    path: '/projects',
    number: 2,
    section: 'Projects',
    icon: '⚙️',
    name: 'Neon Workshop',
    accent: '#22d3ee',
  },
  {
    path: '/experience',
    number: 3,
    section: 'Experience',
    icon: '⚡',
    name: 'Sky Ascent',
    accent: '#fbbf24',
  },
  {
    path: '/contact',
    number: 4,
    section: 'Contact',
    icon: '☕',
    name: 'Starlight Summit',
    accent: '#a78bfa',
  },
];

export const levelByPath = (path) => levels.find((level) => level.path === path);

export const formatLevelNumber = (number) => String(number).padStart(2, '0');
