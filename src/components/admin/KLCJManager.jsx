import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';

export default function KLCJManager() {
  const [activeTab, setActiveTab] = useState('announcements');
  const [announcements, setAnnouncements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'announcements') {
        const { data, error } = await supabase
          .from('klcj_announcements')
          .select('*')
          .order('order_index', { ascending: true });
        if (error) throw error;
        setAnnouncements(data || []);
      } else if (activeTab === 'schedules') {
        const { data, error } = await supabase
          .from('klcj_schedules')
          .select('*')
          .order('order_index', { ascending: true });
        if (error) throw error;
        setSchedules(data || []);
      } else if (activeTab === 'programs') {
        const { data, error } = await supabase
          .from('klcj_programs')
          .select('*')
          .order('order_index', { ascending: true });
        if (error) throw error;
        setPrograms(data || []);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement : ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    const editData = { ...item };

    // Pour les schedules, mapper section vers category pour l'affichage dans le formulaire
    if (activeTab === 'schedules' && editData.section && !editData.category) {
      const sectionToCategory = {
        'semaine': 'Semaine',
        'chabbath': 'Chabbath',
        'cours_semaine': 'Cours Semaine',
        'cours_chabbath': 'Cours Chabbath',
        'cours_enfant': 'Cours enfant'
      };
      editData.category = sectionToCategory[editData.section] || editData.section;
    }

    setFormData(editData);
  };

  const handleDelete = async (table, id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) return;

    try {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      toast.success('Élément supprimé !');
      loadData();
    } catch (error) {
      toast.error('Erreur : ' + error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const table = `klcj_${activeTab}`;

    try {
      let dataToSave = { ...formData };

      // Pour les schedules, mapper category vers section
      if (activeTab === 'schedules' && dataToSave.category) {
        const categoryToSection = {
          'Semaine': 'semaine',
          'Chabbath': 'chabbath',
          'Cours Semaine': 'cours_semaine',
          'Cours Chabbath': 'cours_chabbath',
          'Cours enfant': 'cours_enfant'
        };
        dataToSave.section = categoryToSection[dataToSave.category] || dataToSave.category.toLowerCase().replace(/ /g, '_');
      }

      if (editingItem) {
        const { error } = await supabase
          .from(table)
          .update({ ...dataToSave, updated_at: new Date().toISOString() })
          .eq('id', editingItem.id);
        if (error) throw error;
        toast.success('Élément mis à jour !');
      } else {
        const { error } = await supabase.from(table).insert([dataToSave]);
        if (error) throw error;
        toast.success('Élément créé !');
      }
      setEditingItem(null);
      setFormData({});
      loadData();
    } catch (error) {
      toast.error('Erreur : ' + error.message);
    }
  };

  const toggleActive = async (table, id, currentStatus) => {
    try {
      const { error } = await supabase
        .from(table)
        .update({ is_active: !currentStatus })
        .eq('id', id);
      if (error) throw error;
      toast.success('Statut mis à jour !');
      loadData();
    } catch (error) {
      toast.error('Erreur : ' + error.message);
    }
  };

  const renderAnnouncementsForm = () => (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow mb-6">
      <h3 className="text-xl font-semibold mb-4">
        {editingItem ? 'Modifier' : 'Nouvelle'} Annonce
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Titre</label>
          <input
            type="text"
            required
            value={formData.title || ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Contenu</label>
          <textarea
            required
            rows={4}
            value={formData.content || ''}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Date</label>
          <input
            type="date"
            value={formData.date || ''}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ordre</label>
          <input
            type="number"
            value={formData.order_index || 0}
            onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={formData.is_active ?? true}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="mr-2"
          />
          <label className="text-sm font-medium">Actif</label>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {editingItem ? 'Mettre à jour' : 'Créer'}
          </button>
          {editingItem && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormData({});
              }}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </form>
  );

  const renderSchedulesForm = () => (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow mb-6">
      <h3 className="text-xl font-semibold mb-4">
        {editingItem ? 'Modifier' : 'Nouvel'} Horaire
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Catégorie</label>
          <select
            required
            value={formData.category || 'Semaine'}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="Semaine">Semaine</option>
            <option value="Chabbath">Chabbath</option>
            <option value="Cours Semaine">Cours Semaine</option>
            <option value="Cours Chabbath">Cours Chabbath</option>
            <option value="Cours enfant">Cours enfant</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Jour(s)</label>
          <input
            type="text"
            placeholder="Ex: Dimanche-Vendredi, Vendredi, Samedi"
            value={formData.days || ''}
            onChange={(e) => setFormData({ ...formData, days: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Type de prière / cours (champ libre)</label>
          <input
            type="text"
            required
            placeholder="Ex: Shaharit, Minha-Arvit, Cours matin, Après-midi"
            value={formData.subsection || ''}
            onChange={(e) => setFormData({ ...formData, subsection: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Suggestions: Shaharit, Minha, Arvit, Minha-Arvit, Minha (Vendredi), Arvit Motsaei Chabbath, Matin, Soir, Après-midi
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Heure</label>
          <input
            type="text"
            required
            placeholder="Ex: 7h00, 18h30"
            value={formData.time_value || ''}
            onChange={(e) => setFormData({ ...formData, time_value: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Notes (optionnel)</label>
          <textarea
            rows={2}
            placeholder="Informations additionnelles"
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ordre</label>
          <input
            type="number"
            value={formData.order_index || 0}
            onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={formData.is_active ?? true}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="mr-2"
          />
          <label className="text-sm font-medium">Actif</label>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {editingItem ? 'Mettre à jour' : 'Créer'}
          </button>
          {editingItem && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormData({});
              }}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </form>
  );

  const renderProgramsForm = () => (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow mb-6">
      <h3 className="text-xl font-semibold mb-4">
        {editingItem ? 'Modifier' : 'Nouveau'} Programme
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Titre</label>
          <input
            type="text"
            required
            value={formData.title || ''}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            rows={3}
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Jour et heure</label>
          <input
            type="text"
            required
            placeholder="Ex: Mardi 20h30"
            value={formData.day_time || ''}
            onChange={(e) => setFormData({ ...formData, day_time: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Enseignant</label>
          <input
            type="text"
            value={formData.teacher || ''}
            onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Ordre</label>
          <input
            type="number"
            value={formData.order_index || 0}
            onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={formData.is_active ?? true}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="mr-2"
          />
          <label className="text-sm font-medium">Actif</label>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {editingItem ? 'Mettre à jour' : 'Créer'}
          </button>
          {editingItem && (
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormData({});
              }}
              className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </form>
  );

  const renderList = (items, table) => (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              {item.category && (
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                  {item.category}
                </span>
              )}
              <h4 className="font-semibold">{item.title || `${item.days || 'Tous les jours'} - ${item.subsection}`}</h4>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {item.content || item.time_value || item.day_time}
            </p>
            {item.notes && <p className="text-sm text-gray-500 mt-1 italic">{item.notes}</p>}
            {item.description && <p className="text-sm text-gray-500 mt-1">{item.description}</p>}
            {item.teacher && <p className="text-sm text-gray-700 mt-1">Par: {item.teacher}</p>}
            <p className="text-xs text-gray-400 mt-2">Ordre: {item.order_index}</p>
          </div>
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => toggleActive(table, item.id, item.is_active)}
              className={`px-3 py-1 rounded text-sm ${
                item.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {item.is_active ? 'Actif' : 'Inactif'}
            </button>
            <button
              onClick={() => handleEdit(item)}
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
            >
              Modifier
            </button>
            <button
              onClick={() => handleDelete(table, item.id)}
              className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200"
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <p className="text-gray-500 text-center py-8">Aucun élément</p>
      )}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Gestion KLCJ</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'announcements'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Annonces
        </button>
        <button
          onClick={() => setActiveTab('schedules')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'schedules'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Horaires
        </button>
        <button
          onClick={() => setActiveTab('programs')}
          className={`px-4 py-2 rounded-lg font-medium ${
            activeTab === 'programs'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Programmes
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">Chargement...</div>
      ) : (
        <>
          {activeTab === 'announcements' && (
            <>
              {renderAnnouncementsForm()}
              {renderList(announcements, 'klcj_announcements')}
            </>
          )}
          {activeTab === 'schedules' && (
            <>
              {renderSchedulesForm()}
              {renderList(schedules, 'klcj_schedules')}
            </>
          )}
          {activeTab === 'programs' && (
            <>
              {renderProgramsForm()}
              {renderList(programs, 'klcj_programs')}
            </>
          )}
        </>
      )}
    </div>
  );
}
