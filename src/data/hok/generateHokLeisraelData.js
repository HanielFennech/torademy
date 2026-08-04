import { THEMES } from '../themes/constants';

export function generateHokLeisraelData(defaultAuthorId) {
  try {
    const hokTheme = {
      ...THEMES.HOK_LEISRAEL,
      id: crypto.randomUUID()
    };

    const books = [];
    const lessons = [];

    // Add Bereshith as parent book
    const bereshithId = crypto.randomUUID();
    books.push({
      id: bereshithId,
      name: 'Bereshith',
      description: 'Premier livre de la Torah - Étude quotidienne',
      themes: [hokTheme.id],
      parentBookId: null
    });

    // Define parashiot
    const parashiot = [
      { name: 'Bereshit', description: 'La Création du monde' },
      { name: 'Noah', description: 'L\'histoire du déluge' },
      { name: 'Lekh Lekha', description: 'Le voyage d\'Abraham' },
      { name: 'Vayera', description: 'La visite des anges' },
      { name: 'Hayei Sarah', description: 'La vie de Sarah' },
      { name: 'Toldot', description: 'Les générations d\'Isaac' },
      { name: 'Vayetze', description: 'Le départ de Jacob' },
      { name: 'Vayishlah', description: 'La rencontre avec Esaü' },
      { name: 'Vayeshev', description: 'L\'histoire de Joseph' },
      { name: 'Miketz', description: 'Les rêves de Pharaon' },
      { name: 'Vayigash', description: 'La réunion avec Joseph' },
      { name: 'Vayehi', description: 'Les bénédictions de Jacob' }
    ];

    const weekDays = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

    // Create books and lessons for each parasha
    parashiot.forEach((parasha) => {
      const parashaId = crypto.randomUUID();
      
      books.push({
        id: parashaId,
        name: parasha.name,
        description: `Parashat ${parasha.name} - ${parasha.description}`,
        themes: [],
        parentBookId: bereshithId
      });

      weekDays.forEach((day, dayIndex) => {
        lessons.push({
          id: crypto.randomUUID(),
          name: `${parasha.name} - ${day}`,
          description: `Étude du ${day.toLowerCase()} - Parashat ${parasha.name}`,
          bookId: parashaId,
          text: null,
          order: dayIndex + 1,
          authorId: defaultAuthorId,
          createdAt: new Date().toISOString()
        });
      });
    });

    return {
      themes: [hokTheme],
      books,
      lessons
    };
  } catch (error) {
    console.error('Error generating Hok Leisrael data:', error);
    return { themes: [], books: [], lessons: [] };
  }
}