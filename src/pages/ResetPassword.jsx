import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';

export function ResetPassword() {
  const navigate = useNavigate();
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  // Password validation state
  const [validLength, setValidLength] = useState(false);
  const [hasUpperCase, setHasUpperCase] = useState(false);
  const [hasLowerCase, setHasLowerCase] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(false);
  
  // Check if we have a valid reset token in the URL
  const [hasResetToken, setHasResetToken] = useState(false);
  
  useEffect(() => {
    // Check for password reset token in URL
    const hash = window.location.hash;
    const type = new URLSearchParams(hash.substring(1)).get('type');
    
    if (type === 'recovery') {
      setHasResetToken(true);
    } else {
      // No valid token, redirect to login
      navigate('/login');
    }
  }, [navigate]);
  
  // Check password criteria whenever password changes
  useEffect(() => {
    setValidLength(password.length >= 8);
    setHasUpperCase(/[A-Z]/.test(password));
    setHasLowerCase(/[a-z]/.test(password));
    setHasNumber(/[0-9]/.test(password));
    setPasswordsMatch(password === confirmPassword && password !== '');
  }, [password, confirmPassword]);
  
  // Check if form is valid
  const isFormValid = () => {
    return (
      validLength &&
      hasUpperCase &&
      hasLowerCase &&
      hasNumber &&
      passwordsMatch
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isFormValid()) {
      setError('Veuillez remplir correctement tous les champs');
      return;
    }

    try {
      setError('');
      await updatePassword(password);
      setSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login', { 
          state: { message: 'Mot de passe réinitialisé avec succès. Vous pouvez maintenant vous connecter.' }
        });
      }, 3000);
    } catch (error) {
      console.error('Error updating password:', error);
      setError(error.message || 'Erreur lors de la réinitialisation du mot de passe');
    }
  };

  if (!hasResetToken) {
    return <div className="text-center py-8">Redirection vers la page de connexion...</div>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Réinitialiser votre mot de passe
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Veuillez choisir un nouveau mot de passe sécurisé
          </p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-4 text-sm">
            {error}
          </div>
        )}
        
        {success ? (
          <div className="bg-green-50 border border-green-200 text-green-600 rounded-md p-4 text-sm">
            Mot de passe réinitialisé avec succès. Vous allez être redirigé vers la page de connexion...
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="rounded-md shadow-sm space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Nouveau mot de passe
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="••••••••"
                />
                
                {/* Password criteria checklist */}
                <div className="mt-2 space-y-1">
                  <p className="text-xs font-medium text-gray-700">Le mot de passe doit contenir :</p>
                  <div className="text-xs">
                    <div className={`flex items-center ${validLength ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className="mr-2">{validLength ? '✓' : '○'}</span>
                      <span>Au moins 8 caractères</span>
                    </div>
                    <div className={`flex items-center ${hasUpperCase ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className="mr-2">{hasUpperCase ? '✓' : '○'}</span>
                      <span>Au moins une lettre majuscule</span>
                    </div>
                    <div className={`flex items-center ${hasLowerCase ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className="mr-2">{hasLowerCase ? '✓' : '○'}</span>
                      <span>Au moins une lettre minuscule</span>
                    </div>
                    <div className={`flex items-center ${hasNumber ? 'text-green-600' : 'text-gray-500'}`}>
                      <span className="mr-2">{hasNumber ? '✓' : '○'}</span>
                      <span>Au moins un chiffre</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirmer le mot de passe
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="••••••••"
                />
                
                {/* Password match indicator */}
                {confirmPassword && (
                  <div className={`mt-1 text-xs ${passwordsMatch ? 'text-green-600' : 'text-red-600'}`}>
                    {passwordsMatch ? '✓ Les mots de passe correspondent' : '✗ Les mots de passe ne correspondent pas'}
                  </div>
                )}
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={!isFormValid()}
                className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white ${
                  isFormValid() 
                    ? 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500' 
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                Réinitialiser le mot de passe
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}