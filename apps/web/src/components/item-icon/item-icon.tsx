'use client';

import { useState } from 'react';

import { assetUrl } from '@/lib/assets';

import { Frame, PixelImage, Placeholder } from './item-icon.styles';

// ============================================ TYPES ============================================

type TLoading = 'lazy' | 'eager';

interface IItemIconProps {
  // file name from API
  file: string | null;
  // rendered size in CSS pixels
  size?: number;
  // if the item doesn't have a name
  alt?: string;
  // `eager` – for icons visible right away, default - `lazy`
  loading?: TLoading;
  // draw the iventory-slot frame aroung the icon, default - `true`
  framed?: boolean;
}

interface IIconImageProps {
  file: string;
  size: number;
  alt: string;
  loading: TLoading;
}

// ============================================ Components ============================================

/**
 * The image itself. Falls back to the placeholder if the file fails to load.
 *
 * A plain `<img>`, not `next/image`: icons are tiny pixel art that must stay sharp
 * (no resizing or re-encoding)
 */
const IconImage = ({ file, size, alt, loading }: IIconImageProps) => {
  const [failed, setFailed] = useState<boolean>(false);

  if (failed) return <Placeholder style={{ width: size, height: size }} aria-hidden />;

  return (
    <PixelImage
      src={assetUrl(file)}
      width={size}
      height={size}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

/**
 * An item icon in an inventory-slot frame.
 *
 * @example <ItemIcon file={item.iconFile} size={48} />
 */
export const ItemIcon = ({
  file,
  size = 32,
  alt = '',
  loading = 'lazy',
  framed = true,
}: IItemIconProps) => {
  const icon = file ? (
    <IconImage key={file} file={file} size={size} alt={alt} loading={loading} />
  ) : (
    <Placeholder style={{ width: size, height: size }} aria-hidden />
  );

  return framed ? <Frame>{icon}</Frame> : icon;
};
