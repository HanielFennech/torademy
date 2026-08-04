import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const BOT_USER_AGENTS = [
  'googlebot',
  'bingbot',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'facebookexternalhit',
  'twitterbot',
  'rogerbot',
  'linkedinbot',
  'embedly',
  'quora link preview',
  'showyoubot',
  'outbrain',
  'pinterest/0.',
  'developers.google.com/+/web/snippet',
  'slackbot',
  'vkShare',
  'W3C_Validator',
  'whatsapp',
  'telegrambot'
];

function isBot(userAgent: string): boolean {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return BOT_USER_AGENTS.some(bot => ua.includes(bot));
}

function generateHomePageHTML(): string {
  return `<!DOCTYPE html>
<html lang="fr" dir="ltr">
<head>
  <meta charset="UTF-8">
  <link rel="icon" type="image/png" href="https://torademy.com/Torademy/Images/Logo1.png">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Torademy - Plateforme d'étude de Torah en ligne | Cours et Leçons</title>
  <meta name="description" content="Torademy est votre académie de Torah en ligne. Accédez à des milliers de cours, leçons et shiurim en français. Étudiez le Talmud, la Halakha, la Paracha et bien plus.">
  <meta name="keywords" content="torah, talmud, halakha, shiur, cours torah, étude juive, paracha, torademy, académie torah, cours en ligne">
  <meta name="author" content="Torademy">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://torademy.com/">

  <meta property="og:title" content="Torademy - Plateforme d'étude de Torah en ligne">
  <meta property="og:description" content="Accédez à des milliers de cours de Torah, leçons de Talmud et shiurim en français sur Torademy.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="https://torademy.com/">
  <meta property="og:image" content="https://torademy.com/Torademy/Images/Logo1.png">
  <meta property="og:site_name" content="Torademy">
  <meta property="og:locale" content="fr_FR">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Torademy - Plateforme d'étude de Torah en ligne">
  <meta name="twitter:description" content="Accédez à des milliers de cours de Torah en français">
  <meta name="twitter:image" content="https://torademy.com/Torademy/Images/Logo1.png">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "Torademy",
    "description": "Plateforme d'étude de Torah en ligne avec des cours et leçons en français",
    "url": "https://torademy.com",
    "logo": "https://torademy.com/Torademy/Images/Logo1.png",
    "sameAs": [],
    "educationalLevel": "All Levels",
    "teaches": "Torah, Talmud, Halakha, Jewish Studies"
  }
  </script>
</head>
<body style="padding: 20px; font-family: Arial, sans-serif;">
  <header>
    <h1>Torademy - Plateforme d'étude de Torah en ligne</h1>
    <p>Votre académie Torah avec des milliers de cours et leçons en français</p>
  </header>
  <main>
    <section>
      <h2>Découvrez nos cours de Torah</h2>
      <p>Étudiez le Talmud, la Halakha, la Paracha et bien plus avec Torademy. Accédez à une bibliothèque complète de shiurim et cours en français. Notre plateforme offre des ressources d'apprentissage pour tous les niveaux, des débutants aux étudiants avancés.</p>
    </section>
    <section>
      <h2>Fonctionnalités principales</h2>
      <ul>
        <li><strong>Milliers de cours</strong> - Audio, vidéo et texte disponibles</li>
        <li><strong>Groupes d'étude</strong> - Étudiez en collaboration avec d'autres</li>
        <li><strong>Suivi personnalisé</strong> - Suivez votre progression d'apprentissage</li>
        <li><strong>Calendrier Azkarot</strong> - Rappels pour les dates importantes</li>
        <li><strong>Recherche avancée</strong> - Trouvez rapidement les cours qui vous intéressent</li>
        <li><strong>Seder Yomi</strong> - Programme d'étude quotidien structuré</li>
      </ul>
    </section>
    <section>
      <h2>Contenu disponible</h2>
      <p>Explorez notre vaste collection de contenus éducatifs incluant :</p>
      <ul>
        <li>Cours de Talmud (Guemara, Mishna, Rashi, Tosafot)</li>
        <li>Halakha et lois juives pratiques</li>
        <li>Étude de la Paracha hebdomadaire</li>
        <li>Pensée juive et Moussar</li>
        <li>Histoire juive et traditions</li>
        <li>Préparation aux fêtes juives</li>
      </ul>
    </section>
    <section>
      <h2>Pour tous les niveaux</h2>
      <p>Que vous soyez débutant ou étudiant avancé, Torademy propose des cours adaptés à votre niveau. Notre interface intuitive vous permet de trouver facilement les ressources dont vous avez besoin pour progresser dans votre étude de la Torah.</p>
    </section>
  </main>
</body>
</html>`;
}

async function generateLessonPageHTML(supabase: any, lessonId: string): Promise<string> {
  console.log('[generateLessonPageHTML] Fetching lesson:', lessonId);

  // First, try to get just the lesson
  const { data: lesson, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .maybeSingle();

  if (error) {
    console.error('[generateLessonPageHTML] Error fetching lesson:', error);
    return generateHomePageHTML();
  }

  if (!lesson) {
    console.log('[generateLessonPageHTML] No lesson found for ID:', lessonId);
    return generateHomePageHTML();
  }

  console.log('[generateLessonPageHTML] Lesson found:', lesson.name);

  // Check for active dedication
  const { data: activeDedication } = await supabase
    .rpc('get_active_dedication', { p_lesson_id: lessonId });

  const dedication = activeDedication && activeDedication.length > 0 ? activeDedication[0] : null;

  // Then get the book info separately if needed
  let bookInfo = null;
  let authorInfo = null;

  if (lesson.book_id) {
    const { data: book } = await supabase
      .from('books')
      .select('id, name, description, author_id')
      .eq('id', lesson.book_id)
      .maybeSingle();

    if (book) {
      bookInfo = book;

      if (book.author_id) {
        const { data: author } = await supabase
          .from('authors')
          .select('id, name')
          .eq('id', book.author_id)
          .maybeSingle();

        if (author) {
          authorInfo = author;
        }
      }
    }
  }

  const title = lesson.name || 'Leçon';
  const description = lesson.description || lesson.summary || 'Leçon de Torah sur Torademy';
  const bookName = bookInfo?.name || '';
  const authorName = authorInfo?.name || '';
  const bookDescription = bookInfo?.description || '';
  const tags = lesson.tags || [];

  // Fonction pour nettoyer le HTML et échapper les caractères spéciaux
  const escapeHtml = (text: string) => {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // Fonction pour extraire du texte brut du HTML
  const stripHtml = (html: string) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  };

  // Prépare le contenu complet pour les bots
  const fullText = lesson.text || '';
  const summary = lesson.summary || '';
  const lessonDescription = lesson.description || '';

  // Texte pour la meta description (max 160 caractères)
  const metaDescription = stripHtml(description).substring(0, 160);

  // Contenu textuel complet (on garde tout pour Google)
  const textContent = stripHtml(fullText || summary || lessonDescription);

  // Keywords incluant les tags
  const keywords = ['torah', bookName, authorName, 'leçon', 'étude juive', 'torademy', ...tags].filter(k => k).join(', ');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | ${escapeHtml(bookName)} | Torademy</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="robots" content="index, follow">
  <meta name="keywords" content="${escapeHtml(keywords)}">
  <link rel="canonical" href="https://torademy.com/lesson/${lessonId}">

  <meta property="og:title" content="${dedication ? `✨ Dédicace: ${escapeHtml(dedication.recipient_name)} | ${escapeHtml(title)}` : `${escapeHtml(title)} - ${escapeHtml(bookName)}`}">
  <meta property="og:description" content="${dedication ? `Ce cours est dédié par ${escapeHtml(dedication.user_name)} pour ${escapeHtml(dedication.dedication_type)} de ${escapeHtml(dedication.recipient_name)}. Venez l'étudier pour participer au mérite!` : escapeHtml(metaDescription)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="https://torademy.com/lesson/${lessonId}">
  <meta property="og:site_name" content="Torademy">
  <meta property="og:image" content="https://torademy.com/Torademy/Images/Logo1.png">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "name": "${escapeHtml(title)}",
    "description": "${escapeHtml(metaDescription)}",
    "educationalLevel": "All Levels",
    "teaches": "${escapeHtml(bookName)}",
    "inLanguage": "fr",
    "url": "https://torademy.com/lesson/${lessonId}",
    ${authorName ? `"author": {"@type": "Person", "name": "${escapeHtml(authorName)}"},` : ''}
    "provider": {
      "@type": "EducationalOrganization",
      "name": "Torademy",
      "url": "https://torademy.com"
    }
  }
  </script>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
    h1 { color: #2c5282; margin-bottom: 10px; }
    .meta { color: #718096; margin-bottom: 20px; }
    .content { background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .summary { background: #edf2f7; padding: 15px; border-radius: 6px; margin: 15px 0; }
    footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #718096; }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(title)}</h1>
    <div class="meta">
      ${bookName ? `<p><strong>Livre:</strong> ${escapeHtml(bookName)}</p>` : ''}
      ${authorName ? `<p><strong>Auteur:</strong> ${escapeHtml(authorName)}</p>` : ''}
      ${bookDescription ? `<p><em>${escapeHtml(bookDescription)}</em></p>` : ''}
    </div>
  </header>

  <main>
    <article>
      ${lessonDescription ? `
      <section class="content">
        <h2>Description</h2>
        <p>${escapeHtml(lessonDescription)}</p>
      </section>
      ` : ''}

      ${summary ? `
      <section class="summary">
        <h2>Résumé</h2>
        <div>${escapeHtml(summary)}</div>
      </section>
      ` : ''}

      ${fullText ? `
      <section class="content">
        <h2>Contenu de la leçon</h2>
        <div>${escapeHtml(fullText)}</div>
      </section>
      ` : ''}

      ${!lessonDescription && !summary && !fullText ? `
      <section class="content">
        <p>Cette leçon fait partie du livre "${escapeHtml(bookName)}"${authorName ? ` par ${escapeHtml(authorName)}` : ''}.</p>
        <p>Pour accéder au contenu complet et aux fonctionnalités interactives, visitez <a href="https://torademy.com/lesson/${lessonId}">cette page sur Torademy</a>.</p>
      </section>
      ` : ''}

      ${tags.length > 0 ? `
      <section class="content">
        <h2>Thèmes abordés</h2>
        <p>${tags.map((tag: string) => `<span style="display:inline-block; background:#edf2f7; padding:4px 12px; margin:4px; border-radius:16px;">${escapeHtml(tag)}</span>`).join('')}</p>
      </section>
      ` : ''}
    </article>
  </main>

  <footer>
    <p><a href="https://torademy.com">← Retour à Torademy</a></p>
    <p>Plateforme d'étude de Torah en ligne | Des milliers de cours et leçons en français</p>
  </footer>
</body>
</html>`;
}

async function generateBookPageHTML(supabase: any, bookId: string): Promise<string> {
  const { data: book, error: bookError } = await supabase
    .from('books')
    .select(`
      *,
      authors:author_id (
        id,
        name
      )
    `)
    .eq('id', bookId)
    .maybeSingle();

  if (bookError || !book) {
    return generateHomePageHTML();
  }

  const { data: lessons } = await supabase
    .from('lessons')
    .select('id, title, description, summary')
    .eq('book_id', bookId)
    .order('order_index', { ascending: true })
    .limit(20);

  const title = book.name || 'Livre';
  const description = book.description || `Livre d'étude de Torah: ${title}`;
  const authorName = book.authors?.name || '';

  let lessonsHTML = '';
  if (lessons && lessons.length > 0) {
    lessonsHTML = '<section><h2>Leçons</h2><ul>' +
      lessons.map((l: any) =>
        `<li><a href="https://torademy.com/lesson/${l.id}">${l.title || 'Leçon'}</a>${l.description ? ` - ${l.description.substring(0, 100)}` : ''}</li>`
      ).join('') +
      '</ul></section>';
  }

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} ${authorName ? `- ${authorName}` : ''} | Torademy</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="https://torademy.com/book/${bookId}">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Book",
    "name": "${title}",
    "description": "${description}",
    "inLanguage": "fr",
    ${authorName ? `"author": {"@type": "Person", "name": "${authorName}"},` : ''}
    "publisher": {"@type": "Organization", "name": "Torademy"},
    "url": "https://torademy.com/book/${bookId}"
  }
  </script>
</head>
<body>
  <header>
    <h1>${title}</h1>
    ${authorName ? `<p>Auteur: ${authorName}</p>` : ''}
  </header>
  <main>
    <article>
      <h2>Description</h2>
      <p>${description}</p>
      ${lessonsHTML}
    </article>
  </main>
  <footer>
    <p><a href="https://torademy.com">Retour à Torademy</a></p>
  </footer>
</body>
</html>`;
}

Deno.serve(async (req: Request) => {
  try {
    const url = new URL(req.url);
    const path = url.searchParams.get('path') || '/';

    console.log('[Prerender] Path received:', path);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let html = '';

    if (path === '/' || path === '') {
      console.log('[Prerender] Generating home page');
      html = generateHomePageHTML();
    } else if (path.startsWith('/lesson/')) {
      const lessonId = path.split('/lesson/')[1]?.split('?')[0]?.split('#')[0];
      console.log('[Prerender] Generating lesson page for ID:', lessonId);
      if (lessonId) {
        html = await generateLessonPageHTML(supabase, lessonId);
      } else {
        console.log('[Prerender] No lesson ID found, fallback to home');
        html = generateHomePageHTML();
      }
    } else if (path.startsWith('/book/')) {
      const bookId = path.split('/book/')[1]?.split('?')[0]?.split('#')[0];
      console.log('[Prerender] Generating book page for ID:', bookId);
      if (bookId) {
        html = await generateBookPageHTML(supabase, bookId);
      } else {
        console.log('[Prerender] No book ID found, fallback to home');
        html = generateHomePageHTML();
      }
    } else {
      console.log('[Prerender] Unknown path, generating home page');
      html = generateHomePageHTML();
    }

    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Prerender error:', error);
    return new Response(generateHomePageHTML(), {
      status: 500,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  }
});
