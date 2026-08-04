import React, { useState } from 'react';
import { importTemplates } from '../../data/importTemplates';

export function ImportTemplateDisplay() {
  const [selectedTemplate, setSelectedTemplate] = useState('complete');
  
  const templates = [
    { id: 'theme', label: 'Thème' },
    { id: 'author', label: 'Auteur' },
    { id: 'book', label: 'Livre' },
    { id: 'chapter', label: 'Chapitre' },
    { id: 'lesson', label: 'Cours' },
    { id: 'complete', label: 'Import complet' }
  ];
  
  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(importTemplates[selectedTemplate], null, 2));
  };
  
  return (
    <div className="bg-white shadow sm:rounded-lg mt-6">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
          Modèles d'import JSON
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner un modèle
            </label>
            <div className="flex flex-wrap gap-2">
              {templates.map(template => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`px-3 py-1 rounded-md text-sm ${
                    selectedTemplate === template.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {template.label}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Structure JSON
              </label>
              <button
                onClick={handleCopy}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Copier
              </button>
            </div>
            <pre className="bg-gray-50 p-4 rounded-md overflow-auto text-sm h-[400px]">
              {JSON.stringify(importTemplates[selectedTemplate], null, 2)}
            </pre>
          </div>
          
          <div className="text-sm text-gray-500">
            <p>Instructions:</p>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Sélectionnez le modèle qui correspond à vos besoins</li>
              <li>Copiez le JSON et adaptez-le à vos données</li>
              <li>Collez le JSON modifié dans la zone d'import ci-dessus</li>
              <li>Cliquez sur "Importer" pour ajouter les données à la base</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}