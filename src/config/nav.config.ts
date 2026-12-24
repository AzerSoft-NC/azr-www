/**
 * Navigation Configuration
 *
 * Defines which pages appear in the site navigation and their display order.
 * Astro handles routing via the filesystem — this only controls nav menus.
 */

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterLinkGroup {
  title: string;
  links: NavItem[];
}

export const SiteNavItems: NavItem[] = [
  { label: 'Accueil', href: '/' },
  { label: 'Compétences', href: '/skills/' },
  { label: 'Offres', href: '/offers/' },
  { label: 'Portfolio', href: '/projects/' },
  { label: 'Blog', href: '/blog/' },
  { label: 'À propos', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
];

export const SiteNavCta = {
  label: 'Contactez-nous',
  href: '/contact/',
  icon: 'mail',
  trailingIcon: '',
};

export const FooterNavItems: NavItem[] = [];

export const FooterLinkGroups: FooterLinkGroup[] = [
  {
    title: 'Préstations',
    links: [
      { label: 'Nos Compétences', href: '/skills' },
      { label: 'Nos Offres', href: '/offers' },
      { label: 'Nos Réalisations', href: '/projects' },
    ],
  },
  {
    title: 'Azer Soft',
    links: [
      { label: 'Blog', href: '/blog' },
      { label: 'Contact', href: '/contact' },
      { label: 'À propos', href: '/about' },
    ],
  },
];
