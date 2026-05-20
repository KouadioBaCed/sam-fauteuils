import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, User } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button, Input, Modal, Select } from '@/components/ui';
import { ServiceError } from '@/services/errors';
import { createBackofficeUser } from '@/services/users';
import type { AppRole } from '@/types';

interface UserFormModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Au moins 6 caractères'),
  fullName: z.string().trim().max(80).optional(),
  role: z.enum(['admin', 'user']),
});

type FormValues = z.infer<typeof schema>;

const DEFAULTS: FormValues = {
  email: '',
  password: '',
  fullName: '',
  role: 'user',
};

export function UserFormModal({ open, onClose, onCreated }: UserFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await createBackofficeUser({
        email: values.email,
        password: values.password,
        fullName: values.fullName,
        role: values.role as AppRole,
      });

      if (result.requiresEmailConfirmation) {
        toast.success('Utilisateur créé', {
          description:
            "Un email de confirmation a été envoyé. L'utilisateur pourra se connecter une fois confirmé.",
        });
      } else {
        toast.success('Utilisateur créé', {
          description: `${values.email} peut maintenant se connecter.`,
        });
      }
      reset(DEFAULTS);
      onCreated();
      onClose();
    } catch (e) {
      const msg = e instanceof ServiceError ? e.message : 'Erreur inattendue';
      toast.error(`Échec : ${msg}`);
    }
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Nouvel utilisateur"
      description="Crée un compte pour l'équipe (administrateur ou utilisateur simple)."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Nom complet (optionnel)"
          placeholder="ex : Aminata Koné"
          leftIcon={<User size={16} />}
          autoComplete="off"
          {...register('fullName')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="off"
          placeholder="utilisateur@example.com"
          leftIcon={<Mail size={16} />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Mot de passe initial"
          type="password"
          autoComplete="new-password"
          placeholder="min. 6 caractères"
          leftIcon={<Lock size={16} />}
          error={errors.password?.message}
          hint="L'utilisateur pourra le modifier après sa première connexion."
          {...register('password')}
        />
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <Select
              label="Rôle"
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
            >
              <option value="user">Utilisateur — gère les produits</option>
              <option value="admin">Administrateur — accès complet</option>
            </Select>
          )}
        />

        <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Créer l'utilisateur
          </Button>
        </div>
      </form>
    </Modal>
  );
}
