'use client';

import { useState } from 'react';

import { assetUrl } from '@/lib/assets';

import { Frame, PixelImage, Placeholder } from './item-icon.styles';

// ============================================ TYPES ============================================

interface IItemIconProps {
  // file name from API
  file: string | null;
  // rendered size in CSS pixels
  size?: number;
  // if the item doesn't have a name
  alt?: string;
}

interface IIconImageProps {
  file: string;
  size: number;
  alt: string;
}

// ============================================ Components ============================================

/**
 * The image itself. Falls back to the placeholder if the file fails to load.
 *
 * A plain `<img>`, not `next/image`: icons are tiny pixel art that must stay sharp
 * (no resizing or re-encoding)
 */
const IconImage = ({ file, size, alt }: IIconImageProps) => {
  const [failed, setFailed] = useState<boolean>(false);

  if (failed) return <Placeholder style={{ width: size, height: size }} aria-hidden />;

  return (
    <PixelImage
      src={assetUrl(file)}
      width={size}
      height={size}
      alt={alt}
      loading="lazy"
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
export const ItemIcon = ({ file, size = 32, alt = '' }: IItemIconProps) => {
  return (
    <Frame>
      {file ? (
        <IconImage key={file} file={file} size={size} alt={alt} />
      ) : (
        <Placeholder style={{ width: size, height: size }} aria-hidden />
      )}
    </Frame>
  );
};
