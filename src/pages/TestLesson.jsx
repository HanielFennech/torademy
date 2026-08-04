import React from 'react';
import { Header } from '../components/layout/Header';
import { AudioPlayer } from '../components/lesson/AudioPlayer';
import { PDFViewer } from '../components/pdf/PDFViewer';
import { SefariaTextViewer } from '../components/lesson/content/SefariaTextViewer';

const testLesson = {
  id: 'test-lesson',
  name: 'Cours de test complet',
  description: 'Un exemple de cours avec tous les éléments : titre, description, image, audio et PDF',
  author: 'Rav Haniel Fennech',
  imageUrl: 'https://images.unsplash.com/photo-1583673515143-f06e2b4b4e7a',
  audioUrl: 'https://torademy.com/Torademy/Cours_Audio/Hok_Leisrael/Berechith/1.Berechith/Hok%20leisrael%20Berechith%20-%20mercredi.opus',
  pdfUrls: ['https://torademy.com/Torademy/Cours_Audio/Hok_Leisrael/Berechith/1.Berechith/CoursTest.pdf'],
  sefariaUrl: 'https://www.sefaria.org.il/Mesillat_Yesharim.1?lang=bi'
};

export default function TestLesson() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* En-tête du cours */}
          <div className="p-6 border-b">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {testLesson.name}
            </h1>
            <p className="text-lg text-gray-600 mb-4">
              {testLesson.description}
            </p>
            <p className="text-sm text-gray-500">
              Par {testLesson.author}
            </p>
          </div>

          {/* Image du cours */}
          {testLesson.imageUrl && (
            <div className="relative h-64 sm:h-96">
              <img 
                src={testLesson.imageUrl} 
                alt={testLesson.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Contenu du cours */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Contenu principal */}
            <div className="lg:col-span-2 space-y-6">
              {/* PDF Viewer */}
              <div className="h-[400px] bg-white rounded-lg border">
                <PDFViewer urls={testLesson.pdfUrls} />
              </div>
              
              {/* Sefaria Text Viewer */}
              <div className="h-[400px] bg-white rounded-lg border">
                <SefariaTextViewer url={testLesson.sefariaUrl} />
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Audio Player */}
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <AudioPlayer url={testLesson.audioUrl} />
              </div>
              
              {/* Informations supplémentaires */}
              <div className="bg-white rounded-lg shadow-sm p-4">
                <h3 className="font-medium text-lg mb-2">À propos de ce cours</h3>
                <p className="text-gray-600">
                  Ce cours de test montre tous les éléments possibles d'un cours : 
                  titre, description, image, audio, PDF et texte Sefaria.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}