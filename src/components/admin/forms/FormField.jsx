import React from 'react';

export function FormField({ 
  label, 
  id, 
  type = 'text',
  required = false,
  register,
  className = '',
  ...props 
}) {
  const inputClass = "mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm";
  
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {type === 'textarea' ? (
        <textarea
          id={id}
          {...register(id, { required })}
          rows={3}
          className={inputClass}
          {...props}
        />
      ) : type === 'select' ? (
        <select
          id={id}
          {...register(id, { required })}
          className={inputClass}
          {...props}
        />
      ) : (
        <input
          type={type}
          id={id}
          {...register(id, { required })}
          className={inputClass}
          {...props}
        />
      )}
    </div>
  );
}