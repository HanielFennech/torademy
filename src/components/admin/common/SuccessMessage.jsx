import React from 'react';

export function SuccessMessage({ message }) {
  if (!message) return null;

  return (
    <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-4">
      <p className="text-sm text-green-600">{message}</p>
    </div>
  );
}