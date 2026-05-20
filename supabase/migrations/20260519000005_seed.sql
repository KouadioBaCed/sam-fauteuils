/*
  # Seed — initial categories and a starter catalogue

  Idempotent: re-running the migration won't duplicate rows because we
  match on the unique slug.

  Note: passwords for the admin account are NOT created here. Create an admin
  in the Supabase dashboard (Authentication → Add user), then run:

      UPDATE public.users_profiles
      SET role = 'admin'
      WHERE email = 'your-admin@example.com';
*/

INSERT INTO public.categories (name, slug) VALUES
  ('Salon',         'salon'),
  ('Bureau',        'bureau'),
  ('Salle à Manger','salle-a-manger'),
  ('Relaxation',    'relaxation'),
  ('Gaming',        'gaming'),
  ('Extérieur',     'exterieur')
ON CONFLICT (slug) DO NOTHING;

-- Sample products. Categories looked up by slug to avoid hard-coding uuids.
INSERT INTO public.products (title, slug, description, price, image_url, category_id, stock, is_available)
SELECT
  v.title, v.slug, v.description, v.price, v.image_url, c.id, v.stock, v.is_available
FROM (
  VALUES
    ('Fauteuil de Bureau Exécutif',
     'fauteuil-de-bureau-executif',
     'Fauteuil ergonomique avec support lombaire, accoudoirs réglables et base pivotante à 360°. Parfait pour de longues heures de travail.',
     125000.00,
     'https://images.pexels.com/photos/2762247/pexels-photo-2762247.jpeg?auto=compress&cs=tinysrgb&w=800',
     'bureau', 15, true),
    ('Fauteuil Salon Moderne',
     'fauteuil-salon-moderne',
     'Design contemporain avec rembourrage confortable et tissu premium. Idéal pour votre salon.',
     185000.00,
     'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=800',
     'salon', 8, true),
    ('Fauteuil Relaxation',
     'fauteuil-relaxation',
     'Fauteuil inclinable avec repose-pieds intégré. Parfait pour la détente après une longue journée.',
     220000.00,
     'https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg?auto=compress&cs=tinysrgb&w=800',
     'relaxation', 6, true),
    ('Fauteuil Salle à Manger',
     'fauteuil-salle-a-manger',
     'Design élégant avec pieds en bois massif. Confort et style pour vos repas.',
     95000.00,
     'https://images.pexels.com/photos/2343468/pexels-photo-2343468.jpeg?auto=compress&cs=tinysrgb&w=800',
     'salle-a-manger', 20, true),
    ('Fauteuil Gaming Pro',
     'fauteuil-gaming-pro',
     'Fauteuil gaming avec support cervical, coussin lombaire et dossier inclinable. Pour les gamers exigeants.',
     165000.00,
     'https://images.pexels.com/photos/4009599/pexels-photo-4009599.jpeg?auto=compress&cs=tinysrgb&w=800',
     'gaming', 12, true),
    ('Fauteuil Club Vintage',
     'fauteuil-club-vintage',
     'Style classique en cuir véritable. Un intemporel qui apporte du caractère à votre intérieur.',
     275000.00,
     'https://images.pexels.com/photos/1148955/pexels-photo-1148955.jpeg?auto=compress&cs=tinysrgb&w=800',
     'salon', 4, true)
) AS v(title, slug, description, price, image_url, category_slug, stock, is_available)
JOIN public.categories c ON c.slug = v.category_slug
ON CONFLICT (slug) DO NOTHING;
