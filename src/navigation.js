export const sections = [
  { path: '/about', label: 'About' },
  { path: '/projects', label: 'Projects' },
  { path: '/technologies', label: 'Technologies' },
  { path: '/contact', label: 'Contact' },
];

export const sectionIndexOf = (pathname) =>
  sections.findIndex((section) => section.path === pathname);
