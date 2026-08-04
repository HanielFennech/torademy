import { 
  generateGuemaraData,
  generateHalakhaData,
  generateMoussarData,
  generateJewishCalendarData
} from './themes/generators';
import { generateHokLeisraelData } from './hok/generateHokLeisraelData';

export async function generateTestData() {
  try {
    // Create default author
    const defaultAuthor = {
      id: crypto.randomUUID(),
      name: 'Rav Haniel Fennech',
      description: 'Rabbi of KLCJ in Jérusalem',
      photoUrl: null,
      createdAt: new Date().toISOString()
    };

    // Generate data for each theme
    const hokData = await generateHokLeisraelData(defaultAuthor.id);
    const guemaraData = generateGuemaraData(defaultAuthor.id);
    const halakhaData = generateHalakhaData(defaultAuthor.id);
    const moussarData = generateMoussarData(defaultAuthor.id);
    const calendarData = generateJewishCalendarData(defaultAuthor.id);

    // Combine all data
    return {
      themes: [
        ...hokData.themes,
        ...guemaraData.themes,
        ...halakhaData.themes,
        ...moussarData.themes,
        ...calendarData.themes
      ],
      authors: [defaultAuthor],
      books: [
        ...hokData.books,
        ...guemaraData.books,
        ...halakhaData.books,
        ...moussarData.books,
        ...calendarData.books
      ],
      lessons: [
        ...hokData.lessons,
        ...guemaraData.lessons,
        ...halakhaData.lessons,
        ...moussarData.lessons,
        ...calendarData.lessons
      ],
      stats: {},
      settings: {
        banner: {
          mode: 'latest',
          customLessons: []
        }
      },
      studyGroups: []
    };
  } catch (error) {
    console.error('Error generating test data:', error);
    return {
      themes: [],
      authors: [],
      books: [],
      chapters: [],
      lessons: [],
      stats: {},
      settings: { banner: { mode: 'latest', customLessons: [] } },
      studyGroups: []
    };
  }
}