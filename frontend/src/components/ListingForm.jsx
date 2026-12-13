import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus } from 'lucide-react';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { api } from '@/lib/api';
import { CATEGORIES, CONDITIONS, SIZES } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import FormField from './FormField.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export function NewListing() {
  usePageTitle('Sell');
  return <ListingForm />;
}

export function EditListing() {
  usePageTitle('Edit listing');
  const { id } = useParams();
  const { data, error } = useApi('/api/listings');
  const listing = data?.listings.find((item) => item.id === Number(id));

  if (data && !listing) {
    return (
      <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
        <EmptyState title="That isn't one of your listings">
          <ActionButton to="/closet">Go to my closet</ActionButton>
        </EmptyState>
      </div>
    );
  }
  if (!listing) return <ErrorMessage className="mx-auto max-w-5xl px-4 pt-12">{error}</ErrorMessage>;
  return <ListingForm key={listing.id} listing={listing} />;
}

function ListingForm({ listing }) {
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState(listing?.image_url ?? '');
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: listing?.name ?? '',
      category: listing?.category ?? '',
      size: listing?.size ?? '',
      condition: listing?.condition ?? '',
      price: listing?.price ?? '',
      stock: listing?.stock ?? 1,
      description: listing?.description ?? '',
    },
  });

  const onPhoto = async (event) => {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    setPhotoError('');
    setUploading(true);
    try {
      const body = new FormData();
      body.append('photo', file);
      const { image_url } = await api('/api/uploads', { method: 'POST', body });
      setImageUrl(image_url);
    } catch (err) {
      setPhotoError(err.message);
    } finally {
      setUploading(false);
      input.value = ''; // lets the same file be picked again
    }
  };

  const onSubmit = async (formData) => {
    setError('');
    if (!imageUrl) {
      setPhotoError('Add a photo so buyers can see it.');
      return;
    }
    const body = { ...formData, stock: Number(formData.stock), image_url: imageUrl };
    try {
      const { product } = listing
        ? await api(`/api/listings/${listing.id}`, { method: 'PATCH', body })
        : await api('/api/listings', { method: 'POST', body });
      navigate(`/product/${product.id}`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <h1 className="poster mb-10 text-7xl">{listing ? 'Edit listing' : 'Sell something'}</h1>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-10 md:grid-cols-[2fr_3fr]">
        <div>
          <label className="border-line hover:border-tape has-focus-visible:border-tape bg-panel relative grid aspect-4/5 cursor-pointer place-items-center overflow-hidden rounded-sm border-2 border-dashed transition-colors">
            {imageUrl ? (
              <img src={imageUrl} alt="Your item" className="absolute inset-0 size-full object-cover" />
            ) : (
              <span className="flex flex-col items-center gap-3 p-6 text-center">
                <ImagePlus size={32} aria-hidden="true" />
                <span className="font-bold">Add a photo</span>
                <span className="text-muted text-sm">JPG, PNG, or WebP, up to 10 MB</span>
              </span>
            )}
            {(imageUrl || uploading) && (
              <span role="status" className="bg-ink absolute bottom-3 left-3 rounded-sm px-3 py-2 text-sm font-bold">
                {uploading ? 'Uploading...' : 'Change photo'}
              </span>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Photo"
              className="sr-only"
              onChange={onPhoto}
            />
          </label>
          <ErrorMessage className="mt-2">{photoError}</ErrorMessage>
        </div>

        <div className="grid content-start gap-5 sm:grid-cols-2">
          <FormField
            className="sm:col-span-2"
            label="What is it?"
            placeholder="Washed black denim jacket"
            maxLength={100}
            error={errors.name}
            registration={register('name', { validate: (value) => Boolean(value.trim()) || 'Give your item a name.' })}
          />
          <FormField
            as="select"
            label="Category"
            error={errors.category}
            registration={register('category', { required: 'Pick a category.' })}
          >
            <option value="">Choose one</option>
            {CATEGORIES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </FormField>
          <FormField
            as="select"
            label="Condition"
            error={errors.condition}
            registration={register('condition', { required: 'Pick a condition.' })}
          >
            <option value="">Choose one</option>
            {CONDITIONS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </FormField>
          <FormField
            label="Size"
            list="common-sizes"
            placeholder="M, 32x30, US 10..."
            maxLength={20}
            error={errors.size}
            registration={register('size', { validate: (value) => Boolean(value.trim()) || 'Enter a size.' })}
          />
          <datalist id="common-sizes">
            {SIZES.map((size) => (
              <option key={size} value={size} />
            ))}
          </datalist>
          <FormField
            label="Price in dollars"
            inputMode="decimal"
            placeholder="25"
            error={errors.price}
            registration={register('price', {
              required: 'Set a price.',
              pattern: { value: /^\d{1,8}(\.\d{1,2})?$/, message: 'Enter a price like 25 or 24.50.' },
            })}
          />
          <FormField
            label="How many do you have?"
            inputMode="numeric"
            error={errors.stock}
            registration={register('stock', {
              required: 'Enter a whole number.',
              pattern: { value: /^\d{1,4}$/, message: 'Enter a whole number.' },
            })}
          />
          <FormField
            as="textarea"
            rows={5}
            className="sm:col-span-2"
            label="Description"
            hint="Mention the fit and any flaws."
            maxLength={2000}
            registration={register('description')}
          />
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <ErrorMessage className="w-full">{error}</ErrorMessage>
            <ActionButton type="submit" disabled={isSubmitting || uploading}>
              {listing ? 'Save changes' : 'List it'}
            </ActionButton>
            {listing && (
              <ActionButton variant="outline" to="/closet">
                Cancel
              </ActionButton>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
