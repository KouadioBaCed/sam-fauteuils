import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, Modal, Select, Textarea, Input } from '@/components/ui';
import { useCategories } from '@/services/categories';
import { ServiceError } from '@/services/errors';
import {
  createProduct,
  updateProduct,
} from '@/services/products';
import type { Product, ProductInsert } from '@/types';
import { productSchema, type ProductFormValues } from '../schemas/product';
import { ProductImagePicker } from './ProductImagePicker';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  product?: Product | null;
}

const EMPTY: ProductFormValues = {
  title: '',
  description: '',
  category_id: '',
  price: 0,
  stock: 0,
  is_available: true,
  image_url: '',
};

export function ProductFormModal({
  open,
  onClose,
  onSaved,
  product,
}: ProductFormModalProps) {
  const editing = !!product;
  const { categories, loading: categoriesLoading } = useCategories();

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: EMPTY,
  });

  // Rehydrate when opening for edit / reset when opening for create.
  useEffect(() => {
    if (!open) return;
    reset(
      product
        ? {
            title: product.title,
            description: product.description ?? '',
            category_id: product.category_id,
            price: product.price,
            stock: product.stock,
            is_available: product.is_available,
            image_url: product.image_url,
          }
        : EMPTY,
    );
  }, [open, product, reset]);

  const imageUrl = watch('image_url');

  const onSubmit = handleSubmit(async (values) => {
    try {
      const payload: ProductInsert = {
        title: values.title,
        description: values.description,
        category_id: values.category_id,
        price: values.price,
        stock: values.stock,
        is_available: values.is_available,
        image_url: values.image_url,
      };
      if (editing && product) {
        await updateProduct(product.id, payload);
        toast.success('Produit mis à jour');
      } else {
        await createProduct(payload);
        toast.success('Produit créé');
      }
      onSaved();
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
      size="xl"
      title={editing ? 'Modifier le produit' : 'Nouveau produit'}
      description="Renseignez les informations affichées dans la boutique."
    >
      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-[180px,1fr]">
        <div className="sm:row-span-3">
          <ProductImagePicker
            value={imageUrl}
            onChange={(url) =>
              setValue('image_url', url, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
          {errors.image_url && (
            <p className="mt-2 text-xs text-red-600">{errors.image_url.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Titre"
            placeholder="ex : Fauteuil Lounge Noir"
            error={errors.title?.message}
            {...register('title')}
          />
          <Controller
            control={control}
            name="category_id"
            render={({ field }) => (
              <Select
                label="Catégorie"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={errors.category_id?.message}
                disabled={categoriesLoading || categories.length === 0}
              >
                <option value="">
                  {categoriesLoading ? 'Chargement…' : 'Choisir une catégorie'}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            type="number"
            inputMode="numeric"
            label="Prix (FCFA)"
            placeholder="ex : 120000"
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            type="number"
            inputMode="numeric"
            label="Stock"
            placeholder="ex : 12"
            error={errors.stock?.message}
            {...register('stock')}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="is_available"
            render={({ field }) => (
              <Select
                label="Disponibilité"
                value={field.value ? 'true' : 'false'}
                onChange={(e) => field.onChange(e.target.value === 'true')}
              >
                <option value="true">Disponible</option>
                <option value="false">Indisponible</option>
              </Select>
            )}
          />
          <div />
        </div>

        <div className="sm:col-span-2">
          <Textarea
            label="Description"
            rows={4}
            placeholder="Matières, dimensions, atouts…"
            error={errors.description?.message}
            {...register('description')}
          />
        </div>

        <div className="sm:col-span-2 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Button type="button" variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {editing ? 'Enregistrer' : 'Créer le produit'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
