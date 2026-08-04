/**
 * Templates for JSON import
 * These templates can be used as a reference for importing data into the application
 */

export const importTemplates = {
  // Theme template
  theme: {
    id: "theme1", // Optional, will be generated if not provided
    name: "Guémara",
    description: "Étude du Talmud et discussions rabbiniques",
    image_url: "https://images.unsplash.com/photo-1583673515143-f06e2b4b4e7a?auto=format&fit=crop&q=80"
  },
  
  // Author template
  author: {
    id: "author1", // Optional, will be generated if not provided
    name: "Rav Haniel Fennech",
    description: "Rabbi of KLCJ in Jérusalem",
    photo_url: "https://example.com/photo.jpg" // Optional
  },
  
  // Book template
  book: {
    id: "book1", // Optional, will be generated if not provided
    name: "Traité Berakhot",
    description: "Premier traité du Talmud sur les bénédictions",
    themes: ["theme1"], // Array of theme IDs
    image_url: "https://images.unsplash.com/photo-1505850557988-b858c0aec076?auto=format&fit=crop&q=80", // Optional
    author: "Rav Haniel Fennech", // Optional
    author_id: "author1", // Optional, reference to author
    parent_book_id: null // Optional, reference to parent book
  },
  
  // Chapter template
  chapter: {
    id: "chapter1", // Optional, will be generated if not provided
    book_id: "book1", // Reference to book
    name: "Chapitre 1 - Shema",
    description: "Les lois du Shema Israel", // Optional
    order: 1
  },
  
  // Lesson template
  lesson: {
    id: "lesson1", // Optional, will be generated if not provided
    book_id: "book1", // Reference to book
    chapter_id: "chapter1", // Optional, reference to chapter
    name: "Daf 2a - Introduction",
    description: "Introduction au traité Berakhot", // Optional
    audio_url: "https://torademy.com/Torademy/Cours_Audio/Daf_Yomi/Zraim/Berakhoth/Berakhot_2.mp3", // Optional
    pdf_urls: [ // Optional
      "https://www.sefaria.org/Berakhot.2a?lang=bi"
    ],
    text: "מאימתי קורין את שמע בערבין? משעה שהכהנים נכנסים לאכול בתרומתן", // Optional
    summary: "La Mishna commence par la question fondamentale du moment approprié pour réciter le Shema du soir.", // Optional
    image_url: "https://images.unsplash.com/photo-1583673515143-f06e2b4b4e7a?auto=format&fit=crop&q=80", // Optional
    author: "Rav Haniel Fennech", // Optional
    author_id: "author1", // Optional, reference to author
    order: 1
  },
  
  // Complete import template
  complete: {
    themes: [
      {
        id: "theme1",
        name: "Guémara",
        description: "Étude du Talmud et discussions rabbiniques",
        image_url: "https://images.unsplash.com/photo-1583673515143-f06e2b4b4e7a?auto=format&fit=crop&q=80"
      }
    ],
    authors: [
      {
        id: "author1",
        name: "Rav Haniel Fennech",
        description: "Rabbi of KLCJ in Jérusalem",
        photo_url: null
      }
    ],
    books: [
      {
        id: "book1",
        name: "Traité Berakhot",
        description: "Premier traité du Talmud sur les bénédictions",
        themes: ["theme1"],
        image_url: "https://images.unsplash.com/photo-1505850557988-b858c0aec076?auto=format&fit=crop&q=80",
        author: "Rav Haniel Fennech",
        author_id: "author1"
      }
    ],
    chapters: [
      {
        id: "chapter1",
        book_id: "book1",
        name: "Chapitre 1 - Shema",
        description: "Les lois du Shema Israel",
        order: 1
      }
    ],
    lessons: [
      {
        id: "lesson1",
        book_id: "book1",
        chapter_id: "chapter1",
        name: "Daf 2a - Introduction",
        description: "Introduction au traité Berakhot",
        audio_url: "https://torademy.com/Torademy/Cours_Audio/Daf_Yomi/Zraim/Berakhoth/Berakhot_2.mp3",
        pdf_urls: [
          "https://www.sefaria.org/Berakhot.2a?lang=bi"
        ],
        text: "מאימתי קורין את שמע בערבין? משעה שהכהנים נכנסים לאכול בתרומתן",
        summary: "La Mishna commence par la question fondamentale du moment approprié pour réciter le Shema du soir.",
        image_url: "https://images.unsplash.com/photo-1583673515143-f06e2b4b4e7a?auto=format&fit=crop&q=80",
        author: "Rav Haniel Fennech",
        author_id: "author1",
        order: 1
      },
      {
        id: "lesson2", 
        book_id: "book1",
        chapter_id: "chapter1",
        name: "Daf 2b - Les temps du Shema",
        description: "Discussion sur les différentes opinions concernant le temps du Shema",
        audio_url: "https://torademy.com/Torademy/Cours_Audio/Daf_Yomi/Zraim/Berakhoth/Berakhot_3.mp3",
        pdf_urls: [
          "https://www.sefaria.org/Berakhot.2b?lang=bi"
        ],
        text: "עד סוף האשמורה הראשונה, דברי רבי אליעזר. וחכמים אומרים: עד חצות. רבן גמליאל אומר: עד שיעלה עמוד השחר",
        summary: "La Guemara analyse les différentes opinions des Sages concernant la limite du temps pour réciter le Shema du soir.",
        image_url: "https://images.unsplash.com/photo-1505850557988-b858c0aec076?auto=format&fit=crop&q=80",
        author: "Rav Haniel Fennech",
        author_id: "author1",
        order: 2
      }
    ],
    stats: {
      "lesson1": {
        "listens": 0,
        "downloads": 0
      },
      "lesson2": {
        "listens": 0,
        "downloads": 0
      }
    },
    settings: {
      "banner": {
        "mode": "latest",
        "customLessons": []
      }
    },
    studyGroups: []
  }
};