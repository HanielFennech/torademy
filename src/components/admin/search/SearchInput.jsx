import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export function SearchInput({ value, onChange, placeholder = "Rechercher..." }) {
  return (
    <div className="relative mb-4">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
      </div>
    </div>
  );
}