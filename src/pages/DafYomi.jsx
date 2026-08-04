import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThemeBySlugOrId } from '../hooks/useThemeBySlugOrId';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SEOHead } from '../components/seo/SEOHead';

export function DafYomi() {
  const navigate = useNavigate();
  const { theme, isLoading } = useThemeBySlugOrId('daf-yomi');

  useEffect(() => {
    if (!isLoading && theme) {
      navigate(`/booktheme/${theme.slug || theme.id}`, { replace: true });
    } else if (!isLoading && !theme) {
      navigate('/', { replace: true });
    }
  }, [theme, isLoading, navigate]);

  return (
    <>
      <SEOHead
        pageType="custom"
        defaultTitle="Daf Yomi en français - Torademy | Étudier le Talmud quotidien"
        defaultDescription="Étudiez le Daf Yomi en français sur Torademy. Programme quotidien de Talmud Bavli avec cours audio, textes et commentaires. Rejoignez la communauté mondiale d'étude du Daf Hayomi."
        defaultKeywords={[
          'daf yomi',
          'daf hayomi',
          'daf yomi français',
          'talmud quotidien',
          'guemara quotidienne',
          'étudier le talmud',
          'daf yomi en ligne',
          'cours de talmud',
          'talmud bavli',
          'torademy daf yomi'
        ]}
      />
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">
                Daf Yomi en français - Programme quotidien de Talmud
              </h1>
              <p className="text-xl text-gray-600">
                Étudiez le Talmud Bavli avec le programme mondial du Daf Hayomi
              </p>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Qu'est-ce que le Daf Yomi ?
              </h2>
              <p className="text-gray-700 mb-4">
                Le <strong>Daf Yomi</strong> (littéralement "page quotidienne") est un programme d'étude quotidienne
                du Talmud Bavli. Chaque jour, des milliers de Juifs à travers le monde étudient la même page de Guemara,
                créant une communauté mondiale d'apprentissage.
              </p>
              <p className="text-gray-700">
                Sur Torademy, vous pouvez suivre le <strong>Daf Yomi en français</strong> avec des cours audio,
                des explications détaillées et des commentaires pour faciliter votre étude quotidienne du Talmud.
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-3">
                Programme complet de Daf Yomi
              </h2>
              <ul className="space-y-2 text-gray-700">
                <li>✓ Cours quotidiens en français</li>
                <li>✓ Texte de la Guemara avec traduction</li>
                <li>✓ Commentaires et explications</li>
                <li>✓ Suivi de progression personnalisé</li>
                <li>✓ Groupes d'étude communautaires</li>
              </ul>
            </div>

            <div className="flex items-center justify-center">
              <LoadingSpinner />
              <p className="ml-4 text-gray-600">Chargement du programme Daf Yomi...</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
