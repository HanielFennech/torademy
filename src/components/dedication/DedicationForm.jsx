import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { useCreateDedication } from '../../hooks/useLessonDedication';
import toast from 'react-hot-toast';

const DEDICATION_TYPES = [
  { value: 'Refoua', label: 'Guérison (Refoua Chléma)', icon: '💊', description: 'Pour la santé et la guérison' },
  { value: 'Leilouy Nichmat', label: 'Élévation de l\'âme', icon: '🕯️', description: 'À la mémoire d\'un proche' },
  { value: 'Hatslaha', label: 'Réussite (Hatslaha)', icon: '🌟', description: 'Pour la réussite et le succès' },
  { value: 'Mariage', label: 'Mariage', icon: '💍', description: 'Pour trouver son âme sœur' },
  { value: 'Naissance', label: 'Naissance', icon: '👶', description: 'Pour une naissance ou un nouveau-né' },
  { value: 'Autre', label: 'Autre intention', icon: '✨', description: 'Pour toute autre intention' },
];

export function DedicationForm({ lessonId, onSuccess, onCancel }) {
  const [selectedType, setSelectedType] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [goal, setGoal] = useState('');
  const { createDedication, loading, error } = useCreateDedication();

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!selectedType || !recipientName.trim()) {
    toast.error('Veuillez remplir tous les champs obligatoires');
    return;
  }

  try {
    const newDedication = await createDedication({
      lesson_id: lessonId,
      dedication_type: selectedType,
      recipient_name: recipientName.trim(),
      custom_message: customMessage.trim() || null,
      goal: goal ? parseInt(goal) : null,
    });

    toast.success('✨ Votre dédicace a été créée avec succès !', {
      icon: '🙏',
      duration: 4000,
    });

    if (onSuccess) onSuccess(newDedication); // 👈 renvoie la dédicace créée
  } catch (err) {
    toast.error(err.message || 'Erreur lors de la création de la dédicace');
  }
};


  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-amber-500 to-yellow-500 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-white" />
            <h2 className="text-2xl font-bold text-white">Dédier ce cours</h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Info banner */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Dédicace gratuite pour 24h</strong> - Votre intention sera affichée en haut de cette leçon pendant 24 heures.
              Toutes les personnes qui étudieront ou s'associeront à votre dédicace contribueront au mérite spirituel.
            </p>
          </div>

          {/* Type of dedication */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Type de dédicace *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DEDICATION_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setSelectedType(type.value)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    selectedType === type.value
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{type.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 dark:text-gray-100">
                        {type.label}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {type.description}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Recipient name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Nom de la personne *
            </label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Ex: Sarah bat Rivka, David ben Avraham..."
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Pour une Refoua ou Leilouy Nichmat, indiquez le nom complet avec le nom de la mère
            </p>
          </div>

          {/* Custom message */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Message personnel (optionnel)
            </label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Ajoutez un message personnel..."
              rows={3}
              maxLength={200}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {customMessage.length}/200 caractères
            </p>
          </div>

          {/* Goal */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Objectif de participation (optionnel)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Ex: 50, 100, 200..."
                min="1"
                max="1000"
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
              <div className="flex gap-2">
                {[50, 100, 200].map(value => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setGoal(value.toString())}
                    className={`px-3 py-2 rounded-lg border transition-colors ${
                      goal === value.toString()
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300'
                        : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Nombre de personnes qui s'associeront au mérite. Une jauge sera affichée sur la dédicace.
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 border border-gray-300 dark:border-gray-600 rounded-lg font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !selectedType || !recipientName.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Création...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Créer la dédicace (24h)</span>
                </>
              )}
            </button>
          </div>

          {/* Info footer */}
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            Votre dédicace sera affichée pendant 24 heures. Une seule dédicace active par utilisateur.
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
