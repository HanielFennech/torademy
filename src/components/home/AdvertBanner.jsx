import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';

export function AdvertBanner() {
  const [imageError, setImageError] = useState(false); // Hook toujours avant logique
  const now = new Date().toISOString();

  const { data: banner } = useQuery({
    queryKey: ['currentBanner'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .lte('start_date', now)
        .gte('end_date', now)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    }
  });

  // Fonction pour vérifier si c’est une URL d’image
  const isImageUrl = (url) => {
    if (!url || typeof url !== 'string') return false;
    try {
      const parsed = new URL(url, window.location.origin);
      return /\.(jpe?g|png|gif|webp|svg)$/i.test(parsed.pathname) || url.startsWith('data:image/');
    } catch {
      return false;
    }
  };

  if (!banner) return null;

  const isImage = isImageUrl(banner.content) && !imageError;

  const BannerContent = () => {
    if (isImage) {
      return (
        <div className="relative w-full h-32 sm:h-40 overflow-hidden rounded-md shadow-md">
          <img
            src={banner.content}
            alt={banner.title || 'Bannière publicitaire'}
            className="w-full h-full object-cover object-center"
            loading="lazy"
            onError={() => setImageError(true)}
            aria-label={banner.title}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-700 to-indigo-700 opacity-30 pointer-events-none"
          />
        </div>
      );
    }

    // Fallback texte
    return (
      <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-600 text-white py-8 px-6 rounded-md shadow-md max-w-4xl mx-auto text-center select-text">
        <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 font-serif leading-tight">
          {banner.title}
        </h3>
        <div className="text-base sm:text-lg lg:text-xl font-light leading-relaxed whitespace-pre-line">
          {banner.content}
        </div>
      </div>
    );
  };

  const Wrapper = banner.link_url ? 'a' : 'div';
  const wrapperProps = banner.link_url
    ? {
        href: banner.link_url,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: 'block hover:opacity-90 transition-opacity duration-300 cursor-pointer',
        title: `Cliquez pour visiter : ${banner.title}`,
      }
    : {
        className: 'block',
      };

  return React.createElement(Wrapper, wrapperProps, <BannerContent />);
}
