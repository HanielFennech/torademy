import React, { useState } from 'react';
import { useNetwork } from '../../hooks/useNetwork';

const FALLBACK_IMAGE = 'https://torademy.com/Torademy/Images/logo2Grand.avif';

export function SmartImage({ src, alt, className = '', ...props }) {
  const [hasError, setHasError] = useState(false);
  const { isOnline } = useNetwork();

  const shouldUseFallback = hasError || (!isOnline && !src?.startsWith('data:'));
  const imageSrc = shouldUseFallback ? FALLBACK_IMAGE : src;

  return (
    <img
      src={imageSrc || FALLBACK_IMAGE}
      alt={alt || ''}
      className={className}
      onError={() => setHasError(true)}
      loading="lazy"
      {...props}
    />
  );
}
