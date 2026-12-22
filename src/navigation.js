export const sections = [
  { path: '/about', label: 'About', icon: '✨', accent: '#f9a8d4' },
  { path: '/projects', label: 'Projects', icon: '⚙️', accent: '#5eead4' },
  { path: '/experience', label: 'Experience', icon: '⚡', accent: '#fbbf24' },
  { path: '/contact', label: 'Contact', icon: '☕', accent: '#c4b5fd' },
];

export const sectionIndexByPath = (path) => sections.findIndex((section) => section.path === path);
