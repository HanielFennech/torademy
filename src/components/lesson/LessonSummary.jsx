import React from 'react';

// 🔍 Détection hébreu dominante
function isHebrew(text) {
  if (!text) return false;
  const hebrewChars = (text.match(/[\u0590-\u05FF]/g) || []).length;
  return hebrewChars / text.length > 0.3;
}

// 🔐 Escape HTML
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ✨ Mini markdown + amélioration Torah-friendly
function renderMarkdown(text) {
  if (!text) return '';

  return text
    .split(/\n{2,}/g)
    .map(paragraph => {
      const trimmed = paragraph.trim();
      const isHeb = isHebrew(trimmed);

      let p = escapeHtml(trimmed);

      // 👉 gras **texte**
      p = p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

      // 👉 italique *texte*
      p = p.replace(/\*(.*?)\*/g, '<em>$1</em>');

      // 👉 titres simples (ligne courte)
      if (trimmed.length < 60 && !trimmed.includes('.')) {
        return `
          <h3 class="${
            isHeb ? 'text-right rtl' : 'text-left ltr'
          } font-bold text-gray-900 mt-4 mb-2">
            ${p}
          </h3>
        `;
      }

      const lines = trimmed.split('\n').map(l => l.trim());

      const isBulletList = lines.every(line => line.startsWith('* '));
      const isNumberedList = lines.every(line =>
        /^((\d+\.|\d+\)|\w+\)|\w+\.))\s/.test(line)
      );

      // 👉 LISTES
      if (isBulletList || isNumberedList) {
        const listType = isBulletList ? 'ul' : 'ol';

        const items = lines
          .map(line => {
            let content = line;

            if (isBulletList) {
              content = line.substring(2).trim();
            } else {
              content = content.replace(
                /^(\d+\.|\d+\)|\w+\)|\w+\.)\s+/,
                ''
              );
            }

            return `<li class="leading-relaxed">${content}</li>`;
          })
          .join('');

        return `
          <${listType}
            class="
              ${isHeb ? 'rtl text-right mr-6' : 'ltr text-left ml-6'}
              space-y-1 mt-3 mb-3
              text-gray-700
              marker:text-blue-500
              list-inside
            "
          >
            ${items}
          </${listType}>
        `;
      }

      // 👉 retour ligne
      p = p.replace(/\n/g, '<br>');

      return `
        <p
          class="
            mt-4 mb-4 first:mt-0 last:mb-0
            ${isHeb ? 'rtl text-right' : 'ltr text-left'}
          "
        >
          ${p}
        </p>
      `;
    })
    .join('');
}

export function LessonSummary({ summary }) {
  if (!summary) return null;

  const isHebrewText = isHebrew(summary);

  return (
    <div className="w-full">
      <div className="p-4 sm:p-5">
        <div
          className={`
            text-[17px] sm:text-lg
            text-gray-800
            leading-7 sm:leading-relaxed
            ${isHebrewText
              ? 'rtl text-right font-normal tracking-wide'
              : 'ltr text-left font-light'}
          `}
          dir="auto"
          style={{
            wordBreak: 'break-word',
            lineHeight: '1.9',
          }}
          dangerouslySetInnerHTML={{
            __html: renderMarkdown(summary),
          }}
        />
      </div>
    </div>
  );
}