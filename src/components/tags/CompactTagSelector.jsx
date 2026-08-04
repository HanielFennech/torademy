import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { motion } from 'framer-motion';
import { TagIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { getCurrentParashaTags } from '../../utils/parashaUtils';

export function CompactTagSelector() {
  const navigate = useNavigate();

  const parashaTags = React.useMemo(() => getCurrentParashaTags(), []);

  const { data: tags, isLoading } = useQuery({
    queryKey: ['popularTags', parashaTags.join(',')],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_popular_tags', {
        p_limit: 15,
        p_priority_tags: parashaTags.length > 0 ? parashaTags : [],
      });
      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 10,
    cacheTime: 1000 * 60 * 30,
  });

  if (isLoading) {
    return (
      <div className="flex gap-2 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-7 bg-gray-100 rounded-full w-20 animate-pulse flex-shrink-0" />
        ))}
      </div>
    );
  }

  if (!tags || tags.length === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <div className="flex-shrink-0 flex items-center gap-1.5 text-gray-400">
        <TagIcon className="h-4 w-4" />
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {tags.map((tag, index) => {
          const isPriority = tag.is_priority;
          return (
            <motion.button
              key={tag.tag_name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
              onClick={() => navigate(`/tag/${encodeURIComponent(tag.tag_name)}`)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={
                isPriority
                  ? 'flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-md hover:shadow-lg transition-shadow whitespace-nowrap'
                  : 'flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors whitespace-nowrap'
              }
              type="button"
            >
              {isPriority && <SparklesIcon className="h-3.5 w-3.5" />}
              {tag.tag_name}
              <span className={isPriority ? 'text-[10px] text-white/80 font-normal' : 'text-[10px] text-blue-400 font-normal'}>
                {tag.lesson_count}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
