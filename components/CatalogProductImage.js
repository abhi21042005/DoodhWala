import Image from 'next/image';

const productImageAlt = {
  'milk-desi': 'Fresh Desi cow milk in a reusable glass bottle',
  'milk-a2': 'Fresh A2 Gir cow milk with a Gir cow at the dairy',
  ghee: 'Golden ghee in a glass jar with a spoon',
  paneer: 'Fresh paneer cubes in a ceramic bowl',
  water: 'Clear drinking water in a reusable container with a glass',
};

export default function CatalogProductImage({ kind, src, alt, className = '', aspectRatio = '4 / 3' }) {
  const isLocalProductImage = typeof src === 'string' &&
    (src.startsWith('/images/products/') || src.startsWith('/uploads/')) &&
    !src.startsWith('//') && !src.includes('..');

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-cream ${className}`}
      style={{ aspectRatio }}
    >
      <Image
        src={isLocalProductImage ? src : `/images/products/${kind}.webp`}
        alt={alt || productImageAlt[kind] || 'DoodhWala dairy product'}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 540px"
        quality={75}
        className="object-cover"
      />
    </div>
  );
}

