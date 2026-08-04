import React, { useState } from 'react';
import { Share2, MessageCircle, Mail, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SHARE_PREVIEW_IMAGE = 'https://torademy.com/Torademy/Images/logo2.avif';

export function ShareButton({ lesson, className = '', variant = 'icon' }) {
  const [copied, setCopied] = useState(false);
  const [showPopover, setShowPopover] = useState(false);

  const lessonUrl = `${window.location.origin}/lesson/${lesson.slug || lesson.id}`;
  const shareText = `👉 *${lesson.name}*\n🎧 Écouter le cours : ${lessonUrl}\n🖼️ Aperçu : ${SHARE_PREVIEW_IMAGE}\n✨ Retrouvez encore plein d\'autres cours sur Torademy !`;

  const handleShare = async (e) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({ title: lesson.name, text: shareText, url: lessonUrl });
      } catch {}
      return;
    }
    setShowPopover(v => !v);
  };

  const shareWhatsApp = (e) => {
    e.stopPropagation();
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener');
    setShowPopover(false);
  };

  const shareMail = (e) => {
    e.stopPropagation();
    window.open(`mailto:?subject=${encodeURIComponent(lesson.name)}&body=${encodeURIComponent(shareText)}`, '_blank');
    setShowPopover(false);
  };

  const copyLink = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(shareText).catch(() => {});
    setCopied(true);
    setTimeout(() => { setCopied(false); setShowPopover(false); }, 1500);
  };

  return (
    <div className={`relative ${className}`} onClick={e => e.stopPropagation()}>
      <motion.button
        whileTap={{ scale: 0.88 }}
        onClick={handleShare}
        className={
          variant === 'pill'
            ? 'flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full text-sm font-medium transition-colors'
            : 'p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors'
        }
        aria-label="Partager"
      >
        <Share2 size={variant === 'pill' ? 16 : 18} />
        {variant === 'pill' && <span>Partager</span>}
      </motion.button>

      <AnimatePresence>
        {showPopover && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowPopover(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 bottom-11 z-50 bg-white/90 backdrop-blur-xl shadow-2xl rounded-2xl border border-gray-100 p-2 flex flex-col gap-0.5 min-w-[168px]"
            >
              <button
                onClick={shareWhatsApp}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-green-50 rounded-xl transition-colors"
              >
                <MessageCircle size={15} className="text-green-500 flex-shrink-0" />
                WhatsApp
              </button>
              <button
                onClick={shareMail}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-blue-50 rounded-xl transition-colors"
              >
                <Mail size={15} className="text-blue-500 flex-shrink-0" />
                Email
              </button>
              <div className="border-t border-gray-100 my-0.5" />
              <button
                onClick={copyLink}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors"
              >
                {copied
                  ? <Check size={15} className="text-green-500 flex-shrink-0" />
                  : <Copy size={15} className="text-gray-500 flex-shrink-0" />
                }
                {copied ? 'Copié !' : 'Copier le lien'}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
