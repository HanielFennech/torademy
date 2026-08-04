import React, { useState } from 'react';
import { useUsers } from '../../hooks/api';
import { AdminHeader } from './common/AdminHeader';
import { SearchInput } from './search/SearchInput';
import { useSearch } from './search/useSearch';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function UserManager() {
  const { users, isLoading, error, updateUserRoles } = useUsers();
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const { searchTerm, setSearchTerm, filteredItems: filteredUsers } = useSearch(users);

  const handleRoleToggle = async (userId, role) => {
    try {
      setErrorMessage('');
      const user = users.find(u => u.id === userId);
      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      const newRoles = user.roles.includes(role)
        ? user.roles.filter(r => r !== role)
        : [...user.roles, role];
      
      await updateUserRoles({ userId, roles: newRoles });
      setSuccessMessage('Rôles mis à jour avec succès');
    } catch (error) {
      console.error('Error updating user roles:', error);
      setErrorMessage(error.message || 'Erreur lors de la mise à jour des rôles');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Gérer les utilisateurs">
      <ErrorMessage error={error || errorMessage} />
      <SuccessMessage message={successMessage} />
      
      <SearchInput 
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Rechercher un utilisateur..."
      />

      <div className="mt-6">
        <div className="flex flex-col">
          <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rôles
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers?.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            {user.roles.map(role => (
                              <span key={role} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {role}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-4">
                            <button
                              onClick={() => handleRoleToggle(user.id, 'admin')}
                              className={`px-3 py-1 rounded-md text-sm font-medium ${
                                user.roles.includes('admin')
                                  ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                  : 'bg-green-100 text-green-800 hover:bg-green-200'
                              }`}
                            >
                              {user.roles.includes('admin') ? 'Retirer admin' : 'Ajouter admin'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminHeader>
  );
}