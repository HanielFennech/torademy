import React from 'react';

// Simple function to convert basic markdown to HTML
function renderMarkdown(text) {
  if (!text) return '';
  
  // Replace ** for bold
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Replace * for italics
  formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Replace _ for italics (alternative)
  formatted = formatted.replace(/_(.*?)_/g, '<em>$1</em>');
  
  // Replace __ for bold (alternative)
  formatted = formatted.replace(/__(.*?)__/g, '<strong>$1</strong>');
  
  // Replace ~ for strikethrough
  formatted = formatted.replace(/~(.*?)~/g, '<del>$1</del>');
  
  // Replace newlines with <br>
  formatted = formatted.replace(/\n/g, '<br>');
  
  // Convert URLs to links
  formatted = formatted.replace(
    /(https?:\/\/[^\s]+)/g, 
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-500 hover:underline">$1</a>'
  );
  
  // Convert bullet points
  formatted = formatted.replace(/^- (.*?)$/gm, '<li>$1</li>');
  formatted = formatted.replace(/<li>.*?<\/li>/gs, match => `<ul class="list-disc list-inside my-2">${match}</ul>`);
  
  return formatted;
}

export function LessonText({ text }) {
  if (!text) return null;

  return (
    <div className="h-full overflow-auto p-6">
      <div 
        className="prose max-w-none" 
        dir="rtl"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
      />
    </div>
  );
}