import { supabase } from '../lib/supabase/client';

const FIXED_AUTHOR_ID = 'e391f1ee-6c54-4b01-90e6-d701748f0852';

let dafYomiCounter = 1;
let michnaBrouraCounter = 1;
let torathHaichaLastPdf = null;

const imageMap = {
'Daf Yomi': 'https://torademy.com/Torademy/Images/Daf_Yomi.avif',
'Rambam': 'https://torademy.com/Torademy/Images/Rambam.avif',
//'Hok Leisrael': 'https://torademy.com/Torademy/Images/Hok_Leisrael.avif',
'Hok Leisrael 2': 'https://torademy.com/Torademy/Images/Hok_Leisrael_Tome2.avif',
'Michna Broura': 'https://torademy.com/Torademy/Images/Michna_Beroura.avif',
'Kedath Hanachim': 'https://torademy.com/Torademy/Cours/Torath_Hanachim/Kedath_Hanachim/Kedath_Hanachim.avif',
//'Torath Haicha': 'https://torademy.com/Torademy/Images/Torath_Haicha.avif',
'Ekha': 'https://torademy.com/Torademy/Images/Ekha.png',
'Tanya': 'https://torademy.com/Torademy/Images/Tanya.avif',
'Ben Ich Hai': 'https://torademy.com/Torademy/Cours/Halakha/Ben_Ich_Hai_Halakhoth/Ben_Ich_Hai.avif'
};


function getImageUrl(themeName, bookAncestors = []) {
const searchNames = [themeName, ...bookAncestors];

for (const nameRaw of searchNames) {
if (!nameRaw) continue;
const name = nameRaw.toLowerCase();
if (name.includes('daf yomi')) return imageMap['Daf Yomi'];
if (name.includes('rambam')) return imageMap['Rambam'];
if (name.includes('hok')) return imageMap['Hok Leisrael 2'];
//if (name.includes('hok')) return imageMap['Hok Leisrael'];
if (name.includes('michna')) return imageMap['Michna Broura'];
if (name.includes('kedath')) return imageMap['Kedath Hanachim'];
//if (name.includes('torath')) return imageMap['Torath Haicha'];
if (name.includes('ekha')) return imageMap['Ekha'];
if (name.includes('tanya')) return imageMap['Tanya'];
if (name.includes('hai')) return imageMap['Ben Ich Hai'];
}
return null;
}


function getPdfUrls(themeName, audio_url) {
const name = themeName.toLowerCase();
const urlLower = audio_url.toLowerCase();

if (name.includes('daf yomi')) {
// Exemple de base : https://files.dirshu.co.il/images/PDF/DafYomi/avoda_zara/Avoda_zara-33.pdf
const match = audio_url.match(/Houline_(\d+)\.mp3$/i);
if (match) {
const num = match[1];
return [`https://files.dirshu.co.il/images/PDF/DafYomi/Chulin/chulin-${num}.pdf`];
}
return [];
}

if (urlLower.includes('michna_broura')) {
// Exemple de nom audio_url :
// .../Michna_Broura_T3_147b.mp3
// On cherche un nombre suivi d'une lettre a ou b (case insensitive)

const filename = audio_url.split('/').pop(); // juste le fichier
const match = filename.match(/(\d+)[ _-]?([ABab])\.mp3$/i);
if (match) {
const dafNumber = parseInt(match[1], 10);
const side = match[2].toUpperCase();
const baseHebrewBooksPage = 2; // 196A = 2
const currentOffset = (dafNumber - 196) * 2 + (side === 'B' ? 1 : 0);
const finalPage = baseHebrewBooksPage + currentOffset;
return [`https://beta.hebrewbooks.org/pagefeed/hebrewbooks_org_40448_${finalPage}.pdf`];
}
// Pas trouvé → rien
return [];
}

if (urlLower.includes('kedath')) {
   return [audio_url.replace(/\.mp3$/i, '.pdf')];
}

if (urlLower.includes('torath')) {
// Exemple: Torath_haicha_chapitre_16_31-35_*.mp3 → chapitre16.pdf
const match = audio_url.match(/chapitre[_]?(\d+)/i);
if (match) {
const chapter = match[1];
const pdfUrl = `https://torademy.com/Torademy/Cours_Support/Torath_Haicha/chapitre${chapter}.pdf`;
torathHaichaLastPdf = pdfUrl;
return [pdfUrl];
}
return [];
}

// Par défaut : remplace .mp3 par .pdf
return [audio_url.replace(/\.mp3$/i, '.pdf')];
}


async function getExistingData() {
const { data: themes } = await supabase.from('themes').select('*');
const { data: books } = await supabase.from('books').select('*');
const { data: lessons } = await supabase.from('lessons').select('*');
const { data: bookThemes } = await supabase.from('book_themes').select('*');
return {
themes: themes || [],
books: books || [],
lessons: lessons || [],
bookThemes: bookThemes || []
};
}

function formatName(name) {
return name
.replace(/\.(mp3|txt|bat)$/i, '')
.replace(/([0-9])([A-Za-zÀ-ÿ])/g, '$1 $2')
.replace(/\[\{}]/g, '')
.replace(/_/g, ' ')
.trim()
.split(' ')
.map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
.join(' ');
}

function normalizeName(name) {
return name.replace(/_/g, ' ').trim().toLowerCase();
}

function getLevel(line) {
const indent = line.split('+---')[0] || '';
return indent.length / 4;
}

function getLineInfo(line) {
const level = getLevel(line);
const name = line.replace(/^(\s|[|+\\-])+/, '').trim();
return { level, name, rawLine: line };
}

function getAncestorPath(bookStack, currentLevel) {
const ancestors = [];
for (let lvl = 0; lvl < currentLevel; lvl++) {
const entry = bookStack.find(b => b.level === lvl);
if (entry) {
ancestors.push(entry.book.name.replace(/ /g, '_'));
}
}
return ancestors;
}

async function parseFileStructure(structure) {
const lines = structure.split('\n').filter(line => line.trim());
const data = {
themes: [],
books: [],
lessons: [],
bookThemes: []
};

const {
themes: existingThemes,
books: existingBooks,
lessons: existingLessons,
bookThemes: existingBookThemes
} = await getExistingData();

let currentTheme = null;
let readyForTheme = true;
const bookStack = [];

for (const [index, line] of lines.entries()) {
const { level, name } = getLineInfo(line);
if (!name) continue;

if (!currentTheme && level === 0 && !name.endsWith('.mp3')) {
const themeName = formatName(name);
const normalized = normalizeName(themeName);

currentTheme = existingThemes.find(t => normalizeName(t.name) === normalized)
|| data.themes.find(t => normalizeName(t.name) === normalized);

if (!currentTheme) {
currentTheme = {
id: crypto.randomUUID(),
name: themeName,
description: `Cours de ${themeName}`,
created_at: new Date().toISOString()
};
data.themes.push(currentTheme);
}

readyForTheme = false;
bookStack.length = 0;
continue;
}

if (readyForTheme && name && !name.endsWith('.mp3')) {
const themeName = formatName(name);
const normalized = normalizeName(themeName);

currentTheme = existingThemes.find(t => normalizeName(t.name) === normalized)
|| data.themes.find(t => normalizeName(t.name) === normalized);

if (!currentTheme) {
currentTheme = {
id: crypto.randomUUID(),
name: themeName,
description: `Cours de ${themeName}`,
created_at: new Date().toISOString()
};
data.themes.push(currentTheme);
}

readyForTheme = false;
bookStack.length = 0;
continue;
}

if (name.endsWith('.mp3')) {
if (!currentTheme) continue;

if (bookStack.length === 0 && index > 0) {
const lastLine = lines[index - 1];
const { level: inferredLevel, name: inferredName } = getLineInfo(lastLine);

if (!inferredName.endsWith('.mp3')) {
const bookName = formatName(inferredName);
const existingBook = existingBooks.find(b => b.name === bookName)
|| data.books.find(b => b.name === bookName);

let book = existingBook;
if (!book) {
book = {
id: crypto.randomUUID(),
name: bookName,
description: `${bookName} - ${currentTheme.name}`,
parent_book_id: null,
created_at: new Date().toISOString()
};
data.books.push(book);
}

if (!data.bookThemes.some(bt => bt.book_id === book.id && bt.theme_id === currentTheme.id)
&& !existingBookThemes.some(bt => bt.book_id === book.id && bt.theme_id === currentTheme.id)) {
data.bookThemes.push({
book_id: book.id,
theme_id: currentTheme.id
});
}

bookStack.push({ level: inferredLevel, book });
}
}

if (bookStack.length === 0) continue;

const currentBookEntry = bookStack[bookStack.length - 1];
const currentLevel = currentBookEntry.level;

const ancestorPath = getAncestorPath(bookStack, currentLevel);
const pathBooks = [...ancestorPath, currentBookEntry.book.name.replace(/ /g, '_')];

const audio_url = `https://torademy.com/Torademy/Cours/${currentTheme.name.replace(/ /g, '_')}/${pathBooks.join('/')}/${name}`;
const pdf_urls = getPdfUrls(currentTheme.name, audio_url);
const image_url = getImageUrl(currentTheme.name, ancestorPath);
const lessonName = formatName(name.replace('.mp3', ''));

const alreadyExists = existingLessons.some(l =>
l.name === lessonName && l.book_id === currentBookEntry.book.id
) || data.lessons.some(l =>
l.name === lessonName && l.book_id === currentBookEntry.book.id
);

if (!alreadyExists) {
const lesson = {
id: crypto.randomUUID(),
name: lessonName,
description: `${currentBookEntry.book.name} - ${lessonName}`,
book_id: currentBookEntry.book.id,
audio_url,
pdf_urls,
image_url,
author_id: FIXED_AUTHOR_ID,
order: data.lessons.filter(l => l.book_id === currentBookEntry.book.id).length + 1,
created_at: new Date().toISOString()
};
data.lessons.push(lesson);

if (currentTheme.name.toLowerCase().includes('torath')) {
torathHaichaLastPdf = pdf_urls[0];
}
}

} else {
if (!currentTheme) continue;

const bookName = formatName(name);
const parentEntry = bookStack.find(b => b.level === level - 1);
const parentBook = parentEntry?.book ?? null;
const parentBookId = parentBook?.id ?? null;

if (bookName === parentBook?.name) continue;

const existingBook = existingBooks.find(b =>
b.name === bookName && b.parent_book_id === parentBookId
) || data.books.find(b =>
b.name === bookName && b.parent_book_id === parentBookId
);

let book = existingBook;
if (!book) {
book = {
id: crypto.randomUUID(),
name: bookName,
description: `${bookName} - ${currentTheme.name}`,
parent_book_id: parentBookId,
created_at: new Date().toISOString()
};
data.books.push(book);
}

if (!data.bookThemes.some(bt =>
bt.book_id === book.id && bt.theme_id === currentTheme.id
) && !existingBookThemes.some(bt =>
bt.book_id === book.id && bt.theme_id === currentTheme.id
)) {
data.bookThemes.push({
book_id: book.id,
theme_id: currentTheme.id
});
}

bookStack.push({ level, book });

for (let i = bookStack.length - 2; i >= 0; i--) {
if (bookStack[i].level >= level) {
bookStack.splice(i, 1);
}
}
}
}

return data;
}

export async function saveFileStructure(structure, dryRun = false) {
const data = await parseFileStructure(structure);
if (dryRun) {
console.log('=== Dry Run - Aperçu des données à insérer ===');
console.log('Themes:', data.themes.map(t => t.name));
console.log('Books:', data.books.map(b => `${b.name} (Parent: ${b.parent_book_id})`));
console.log('BookThemes:', data.bookThemes.map(bt => `Book: ${bt.book_id}, Theme: ${bt.theme_id}`));
console.log('Lessons:', data.lessons.map(l => `${l.name} -> ${l.audio_url} | PDFs: ${l.pdf_urls.join(', ')} | IMG: ${l.image_url}`));
return data;
}

if (data.themes.length > 0) {
const { error } = await supabase.from('themes').insert(data.themes);
if (error) throw error;
}

if (data.books.length > 0) {
const { error } = await supabase.from('books').insert(data.books);
if (error) throw error;
}

if (data.bookThemes.length > 0) {
const uniqueBookThemes = data.bookThemes.filter(
(bt, index, self) =>
index === self.findIndex(t =>
t.book_id === bt.book_id && t.theme_id === bt.theme_id
)
);
const { error } = await supabase.from('book_themes').insert(uniqueBookThemes);
if (error) throw error;
}

let lessonIds = [];
if (data.lessons.length > 0) {
const { data: insertedLessons, error } = await supabase
.from('lessons')
.insert(data.lessons)
.select('id');
if (error) throw error;
lessonIds = insertedLessons ? insertedLessons.map(l => l.id) : [];
}

return { ...data, lessonIds };
}