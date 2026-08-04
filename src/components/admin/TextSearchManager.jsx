import React from 'react';
import { AdminHeader } from './common/AdminHeader';
import { TextSearch } from '../TextSearch';

export function TextSearchManager() {
  return (
    <AdminHeader title="Recherche de textes">
      <TextSearch />
    </AdminHeader>
  );
}