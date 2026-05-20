import { z } from 'zod';

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Veuillez saisir votre nom complet').max(80),
  phone: z
    .string()
    .trim()
    .min(8, 'Numéro de téléphone invalide')
    .max(20)
    .regex(/^[+0-9\s()-]+$/, 'Caractères non autorisés'),
  address: z.string().trim().min(5, 'Adresse trop courte').max(200),
  notes: z.string().trim().max(500).optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
