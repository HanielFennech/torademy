import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import { UserIcon, UsersIcon } from '@heroicons/react/24/outline';

export function MemberAutocomplete({ members, value, onChange, onSelect, placeholder }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [groupMatches, setGroupMatches] = useState([]);
  const [userMatches, setUserMatches] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchTerm = (value || '').toLowerCase().trim();

    // Always filter group members
    if (!searchTerm) {
      setGroupMatches([]);
    } else {
      setGroupMatches(
        members.filter(member =>
          member.name.toLowerCase().includes(searchTerm)
        )
      );
    }

    // Debounce search of registered Torademy users
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!searchTerm || searchTerm.length < 1) {
      setUserMatches([]);
      setShowSuggestions(false);
      return;
    }

    setLoadingUsers(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const { data, error } = await supabase
          .rpc('search_users', { search_query: searchTerm });

        if (error) throw error;

        const formatted = (data || []).map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          isRegisteredUser: true,
        }));
        setUserMatches(formatted);
      } catch (err) {
        setUserMatches([]);
      } finally {
        setLoadingUsers(false);
      }
    }, 250);

    setShowSuggestions(true);
  }, [value, members]);

  const handleInputChange = (e) => {
    onChange(e.target.value);
  };

  const handleSelectMember = (member) => {
    onSelect(member);
    setShowSuggestions(false);
  };

  const hasAnyMatches = groupMatches.length > 0 || userMatches.length > 0;

  return (
    <div ref={wrapperRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => {
          if (hasAnyMatches || (value && value.length >= 1)) {
            setShowSuggestions(true);
          }
        }}
        placeholder={placeholder}
        required
        maxLength={50}
        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
      />

      {showSuggestions && (hasAnyMatches || loadingUsers) && (
        <div className="absolute z-10 mt-1 w-full bg-white shadow-lg rounded-md border border-gray-200 max-h-64 overflow-auto">
          {/* Group members section */}
          {groupMatches.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 sticky top-0 flex items-center gap-1.5">
                <UsersIcon className="w-3.5 h-3.5" />
                Membres du groupe
              </div>
              {groupMatches.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectMember(member)}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 flex items-center gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-gray-900 truncate">{member.name}</div>
                    {member.phone && (
                      <div className="text-sm text-gray-500 truncate">{member.phone}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Registered Torademy users section */}
          {(loadingUsers || userMatches.length > 0) && (
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 sticky top-0 flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5" />
                Utilisateurs Torademy
                {loadingUsers && (
                  <span className="ml-1 inline-block w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                )}
              </div>
              {userMatches.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelectMember(user)}
                  className="w-full text-left px-4 py-2 hover:bg-indigo-50 border-b border-gray-100 last:border-b-0 flex items-center gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-gray-900 truncate">{user.name}</div>
                    <div className="text-sm text-gray-500 truncate">{user.email}</div>
                  </div>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 flex-shrink-0">
                    Inscrit
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* No results */}
          {!loadingUsers && !hasAnyMatches && (
            <div className="px-4 py-3 text-sm text-gray-500 text-center">
              Aucun utilisateur trouvé. Ce nom sera créé comme nouveau membre.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
