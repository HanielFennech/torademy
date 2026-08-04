import React from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';

export function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h1 className="text-2xl font-bold text-gray-900">Conditions Générales d'Utilisation</h1>
            <p className="text-sm text-gray-500 mt-1">Date de dernière mise à jour : 12 juin 2025</p>
          </div>
          
          <div className="p-6 prose max-w-none">
            <h2>1. Présentation du site</h2>
            <p>
              Torademy.com est une plateforme dédiée à l'apprentissage et à la diffusion de la Torah, 
              à travers des cours audio, vidéo, et d'autres supports éducatifs. L'accès au site permet 
              aux utilisateurs de suivre un programme d'étude régulier, d'écouter des cours, et de suivre 
              leur progression.
            </p>
            <p>
              Le site est édité et administré par H. Fennech (ci-après : "l'Éditeur").
            </p>

            <h2>2. Acceptation des conditions</h2>
            <p>
              En accédant à Torademy.com, vous acceptez sans réserve les présentes Conditions Générales 
              d'Utilisation. Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser le site.
            </p>

            <h2>3. Accès et inscription</h2>
            <p>
              Certaines fonctionnalités du site requièrent une inscription (ex : suivi personnalisé du 
              programme Seder Yomi).
            </p>
            <p>
              L'utilisateur s'engage à fournir des informations exactes lors de son inscription et à les 
              mettre à jour si nécessaire.
            </p>
            <p>
              L'accès au site peut être temporairement interrompu pour maintenance ou en cas de force majeure.
            </p>

            <h2>4. Utilisation des contenus</h2>
            <p>
              Tous les contenus disponibles sur Torademy.com (cours audio, vidéos, textes, documents, 
              images, etc.) sont protégés par les lois en vigueur sur le droit d'auteur.
            </p>
            <p>
              Ces contenus sont mis à disposition exclusivement pour un usage personnel et non commercial.
              Toute reproduction, modification, diffusion ou publication, partielle ou totale, sans 
              autorisation écrite préalable de l'Éditeur est strictement interdite.
            </p>

            <h2>5. Respect de l'esprit du site</h2>
            <p>
              Torademy.com est un site dédié à l'étude de la Torah, dans le respect des valeurs du judaïsme.
            </p>
            <p>
              Il est formellement interdit :
            </p>
            <ul>
              <li>de publier ou transmettre des propos injurieux, vulgaires, haineux ou irrespectueux ;</li>
              <li>d'utiliser le site à des fins contraires à la halakha, à l'éthique juive ou aux lois en vigueur.</li>
            </ul>
            <p>
              L'Éditeur se réserve le droit de supprimer tout compte ou contenu allant à l'encontre de ces 
              principes, sans préavis.
            </p>

            <h2>6. Protection des données personnelles</h2>
            <p>
              Certaines données peuvent être collectées lors de votre navigation ou de votre inscription 
              (nom, email, historique de cours, etc.).
              Ces données sont utilisées uniquement pour améliorer l'expérience utilisateur et ne seront 
              jamais cédées à des tiers sans votre consentement explicite.
            </p>
            <p>
              Le site peut également utiliser des cookies pour le bon fonctionnement de certaines fonctionnalités.
            </p>
            <p>
              Conformément à la loi en vigueur, vous disposez d'un droit d'accès, de rectification et de 
              suppression de vos données personnelles. Pour cela, contactez-nous à l'adresse indiquée ci-dessous.
            </p>

            <h2>7. Responsabilités</h2>
            <p>
              L'Éditeur met tout en œuvre pour assurer la fiabilité et la qualité du contenu proposé. Toutefois :
            </p>
            <ul>
              <li>Il ne saurait être tenu responsable des éventuelles erreurs, inexactitudes ou omissions ;</li>
              <li>L'utilisation des contenus se fait sous la seule responsabilité de l'utilisateur ;</li>
              <li>L'Éditeur n'est pas responsable en cas d'interruption de service ou de dysfonctionnement technique.</li>
            </ul>

            <h2>8. Modifications des CGU</h2>
            <p>
              L'Éditeur se réserve le droit de modifier les présentes Conditions Générales d'Utilisation à tout moment.
              Les utilisateurs seront informés des changements par une mention visible sur le site. L'utilisation 
              continue du site après modification vaut acceptation des nouvelles conditions.
            </p>

            <h2>9. Contact</h2>
            <p>
              Pour toute question relative à l'utilisation du site, ou pour exercer vos droits concernant 
              vos données personnelles, vous pouvez nous contacter à l'adresse suivante :
              contact@torademy.com
            </p>
          </div>
          
          <div className="px-6 py-4 bg-gray-50 border-t">
            <Link to="/" className="text-blue-600 hover:text-blue-800">
              ← Retour à l'accueil
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}