import React from 'react';

export function AdminHeader({ title, children }) {
  return (
    <div className="bg-white shadow sm:rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
          {title}
        </h3>
        {children}
      </div>
    </div>
  );
}