import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { CreditCard, Building2, Globe, Copy, CheckCircle, X } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function Donations() {
  const [copiedField, setCopiedField] = useState(null);
  
  // CHANGEMENT 1 : On stocke l'URL active au lieu d'un simple booléen true/false
  const [activeUrl, setActiveUrl] = useState(null); 

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success('Copié dans le presse-papier !');
    setTimeout(() => setCopiedField(null), 2000);
  };

  const paymentMethods = [
    {
      id: 'online',
      icon: CreditCard,
      title: 'Paiement en ligne',
      subtitle: 'Par carte bancaire',
      color: 'from-blue-500 to-indigo-600',
      content: (
        <div className="space-y-4">
          <p className="text-gray-700 text-center mb-6">
            Effectuez votre don rapidement et en toute sécurité via MyGabay
          </p>

          <div className="flex flex-col gap-3">
            {/* BOUTON PRINCIPAL : Ouvre la modale avec le lien TROUMA */}
            <button
              onClick={() => setActiveUrl('https://www.mygabay.com/truma/1066/TROUMA')}
              className="block w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 text-center shadow-lg"
            >
              Faire un don maintenant
            </button>

            <a
              href="https://torademy.com/Torademy/KLCJ/Tuto_MyGabay.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-center text-blue-600 hover:text-blue-800 underline"
            >
              📄 Tutoriel – Comment remplir les informations de carte bancaire (site en hébreu)
            </a>

            <div className="text-xs text-gray-500 text-center mt-2 space-y-1">
              <p>
                Vous avez déjà une <span className="font-medium">promesse de don</span> enregistrée
                par le trésorier ?
              </p>
              
              {/* CHANGEMENT 2 : Ce lien est devenu un bouton qui ouvre la modale avec le lien TACHLOUM */}
              <button
                onClick={() => setActiveUrl('https://www.mygabay.com/truma/1066/TACHLOUM_ALHECHBON')}
                className="text-blue-600 hover:text-blue-800 underline bg-transparent border-0 p-0 cursor-pointer inline"
              >
                Régler une promesse existante
              </button>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'local',
      icon: Building2,
      title: 'Virement local (Israël)',
      subtitle: 'Compte bancaire Discount',
      color: 'from-emerald-500 to-teal-600',
      content: (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-6 rounded-xl border border-emerald-200">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Nom du compte</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-emerald-100">
                  <span className="font-semibold text-gray-800">קהילה לשם שמים ירושלים</span>
                  <button
                    onClick={() => copyToClipboard('קהילה לשם שמים ירושלים', 'name-local')}
                    className="text-emerald-600 hover:text-emerald-700"
                  >
                    {copiedField === 'name-local' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Banque</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-emerald-100">
                  <span className="font-semibold text-gray-800">דיסקונט 11 סניף 162</span>
                  <button
                    onClick={() => copyToClipboard('דיסקונט 11 סניף 162', 'bank')}
                    className="text-emerald-600 hover:text-emerald-700"
                  >
                    {copiedField === 'bank' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Numéro de compte</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-emerald-100">
                  <span className="font-mono text-lg font-bold text-gray-800">181561664</span>
                  <button
                    onClick={() => copyToClipboard('181561664', 'account')}
                    className="text-emerald-600 hover:text-emerald-700"
                  >
                    {copiedField === 'account' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )
    },
    {
      id: 'international',
      icon: Globe,
      title: 'Virement international',
      subtitle: 'IBAN & SWIFT',
      color: 'from-violet-500 to-purple-600',
      content: (
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-violet-50 to-purple-50 p-6 rounded-xl border border-violet-200">
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Nom du compte</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-violet-100">
                  <span className="font-semibold text-gray-800">Kehila lechem chamayim yeroushalayim</span>
                  <button
                    onClick={() => copyToClipboard('Kehila lechem chamayim yeroushalayim', 'name-intl')}
                    className="text-violet-600 hover:text-violet-700"
                  >
                    {copiedField === 'name-intl' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">IBAN</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-violet-100">
                  <span className="font-mono text-lg font-bold text-gray-800">IL68 0111 6200 0018 1561 664</span>
                  <button
                    onClick={() => copyToClipboard('IL68 0111 6200 0018 1561 664', 'iban')}
                    className="text-violet-600 hover:text-violet-700"
                  >
                    {copiedField === 'iban' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-600">Code SWIFT</label>
                <div className="flex items-center justify-between bg-white p-3 rounded-lg mt-1 border border-violet-100">
                  <span className="font-mono text-lg font-bold text-gray-800">IDBLILIT162</span>
                  <button
                    onClick={() => copyToClipboard('IDBLILIT162', 'swift')}
                    className="text-violet-600 hover:text-violet-700"
                  >
                    {copiedField === 'swift' ? <CheckCircle size={20} /> : <Copy size={20} />}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col relative">
      <Header />

      {/* === MODALE MYGABAY === */}
      <AnimatePresence>
        {/* CHANGEMENT 3 : On vérifie si activeUrl existe (n'est pas null) */}
        {activeUrl && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Fond sombre (backdrop) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveUrl(null)} // Fermeture au clic dehors
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            
            {/* Conteneur de la modale */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* En-tête de la modale */}
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                <span className="font-semibold text-gray-700 flex items-center gap-2">
                   <CreditCard className="w-4 h-4" /> Don sécurisé via MyGabay
                </span>
                <button 
                  onClick={() => setActiveUrl(null)} // Fermeture au clic croix
                  className="p-1 rounded-full hover:bg-gray-200 transition-colors"
                >
                  <X size={24} className="text-gray-500" />
                </button>
              </div>

              {/* Iframe avec URL dynamique */}
              <div className="flex-1 w-full bg-gray-50">
                 <iframe 
                   src={activeUrl} 
                   title="Don MyGabay"
                   className="w-full h-full border-0"
                   allow="payment"
                 />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* === Contenu KLCJ === */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="mb-6">
            <img
              src="https://torademy.com/Torademy/KLCJ/Logo_KLCJ.avif"
              alt="Logo KLCJ"
              className="mx-auto w-20 h-20 object-contain"
            />
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Soutenez KLCJ
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Votre générosité permet de maintenir et développer les activités de notre communauté
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {paymentMethods.map((method, index) => {
            const Icon = method.icon;
            return (
              <motion.div
                key={method.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow duration-300"
              >
                <div className={`bg-gradient-to-r ${method.color} p-6 text-white`}>
                  <Icon size={32} className="mb-3" />
                  <h3 className="text-xl font-bold mb-1">{method.title}</h3>
                  <p className="text-white/90 text-sm">{method.subtitle}</p>
                </div>
                <div className="p-6">{method.content}</div>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-8 border-2 border-amber-200 shadow-lg"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Tizkou Lemitswoth</h2>
            <p className="text-gray-700 text-lg">
              Que vous soyez bénis pour votre générosité et votre soutien à notre communauté
            </p>
          </div>
        </motion.div>

      </main>
    </div>
  );
}