export const ROUTES = {
  home: '/',
  products: '/produits',
  product: (id: string) => `/produits/${id}`,
  about: '/a-propos',
  admin: {
    root: '/admin',
    login: '/admin/login',
    dashboard: '/admin',
    products: '/admin/produits',
    users: '/admin/utilisateurs',
    profile: '/admin/profil',
  },
} as const;
