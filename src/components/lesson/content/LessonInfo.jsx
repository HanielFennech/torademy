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

export function LessonInfo({ lesson }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <h3 className="text-lg font-medium mb-2">À propos de cette leçon</h3>
      <div 
        className="text-gray-600"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(lesson.description) }}
      />
      {lesson.author && (
        <p className="text-gray-500 mt-2">Par {lesson.author}</p>
      )}
    </div>
  );
}