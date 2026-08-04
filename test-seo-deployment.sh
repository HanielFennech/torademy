#!/bin/bash

# Script de test du déploiement SEO pour Torademy
# Ce script vérifie que tous les éléments SEO sont correctement déployés

echo "=========================================="
echo "Test du Déploiement SEO - Torademy"
echo "=========================================="
echo ""

SITE_URL="https://torademy.com"
SUPABASE_URL="https://cpwfgiqanzcomixsijqc.supabase.co"

# Couleurs pour le terminal
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Fonction pour afficher les résultats
check_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC} - $2"
    else
        echo -e "${RED}✗ FAIL${NC} - $2"
    fi
}

echo "Test 1 : Vérification du fichier index.html"
echo "--------------------------------------------"
RESPONSE=$(curl -s $SITE_URL/index.html)
if echo "$RESPONSE" | grep -q "static-content"; then
    check_result 0 "Le contenu statique est présent dans index.html"
else
    check_result 1 "Le contenu statique est ABSENT de index.html"
    echo -e "${YELLOW}Action requise : Uploader le dossier /dist sur le serveur${NC}"
fi
echo ""

echo "Test 2 : Simulation d'un bot Google"
echo "--------------------------------------------"
RESPONSE=$(curl -s -A "Googlebot" $SITE_URL/)
if echo "$RESPONSE" | grep -q "static-content"; then
    check_result 0 "Les bots voient le contenu statique"
else
    check_result 1 "Les bots ne voient PAS le contenu statique"
    echo -e "${YELLOW}Action requise : Vérifier bot-detector.php et .htaccess${NC}"
fi
echo ""

echo "Test 3 : Vérification des meta tags"
echo "--------------------------------------------"
RESPONSE=$(curl -s $SITE_URL/)
if echo "$RESPONSE" | grep -q 'meta name="description"'; then
    check_result 0 "Meta description présente"
else
    check_result 1 "Meta description ABSENTE"
fi

if echo "$RESPONSE" | grep -q 'meta name="keywords"'; then
    check_result 0 "Meta keywords présents"
else
    check_result 1 "Meta keywords ABSENTS"
fi

if echo "$RESPONSE" | grep -q 'property="og:title"'; then
    check_result 0 "Open Graph tags présents"
else
    check_result 1 "Open Graph tags ABSENTS"
fi

if echo "$RESPONSE" | grep -q '"@type": "EducationalOrganization"'; then
    check_result 0 "JSON-LD structured data présent"
else
    check_result 1 "JSON-LD structured data ABSENT"
fi
echo ""

echo "Test 4 : Vérification de l'edge function Supabase"
echo "--------------------------------------------"
RESPONSE=$(curl -s "$SUPABASE_URL/functions/v1/prerender?path=/")
if echo "$RESPONSE" | grep -q "Torademy"; then
    check_result 0 "Edge function prerender fonctionne"
else
    check_result 1 "Edge function prerender ne répond pas"
    echo -e "${YELLOW}Action requise : Vérifier le déploiement de l'edge function${NC}"
fi
echo ""

echo "Test 5 : Vérification de robots.txt"
echo "--------------------------------------------"
RESPONSE=$(curl -s $SITE_URL/robots.txt)
if echo "$RESPONSE" | grep -q "User-agent"; then
    check_result 0 "robots.txt est accessible"
else
    check_result 1 "robots.txt est INACCESSIBLE"
fi
echo ""

echo "Test 6 : Vérification de sitemap.xml"
echo "--------------------------------------------"
RESPONSE=$(curl -s $SITE_URL/sitemap.xml)
if echo "$RESPONSE" | grep -q "urlset"; then
    check_result 0 "sitemap.xml est accessible"
else
    check_result 1 "sitemap.xml est INACCESSIBLE"
fi
echo ""

echo "Test 7 : Vérification du titre de la page"
echo "--------------------------------------------"
RESPONSE=$(curl -s $SITE_URL/)
if echo "$RESPONSE" | grep -q "Plateforme d'étude de Torah en ligne"; then
    check_result 0 "Le titre SEO optimisé est présent"
else
    check_result 1 "Le titre SEO optimisé est ABSENT"
fi
echo ""

echo "=========================================="
echo "Fin des Tests"
echo "=========================================="
echo ""
echo "Prochaines étapes :"
echo "1. Si tous les tests passent : Demander une réindexation sur Google Search Console"
echo "2. Si certains tests échouent : Suivre les actions requises ci-dessus"
echo "3. Attendre 48-72h et vérifier l'indexation dans Google Search Console"
echo ""
echo "Pour demander une réindexation :"
echo "https://search.google.com/search-console > Inspection d'URL > Demander une indexation"
echo ""
