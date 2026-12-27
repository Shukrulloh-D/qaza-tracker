/** Ссылка на отрывок Корана: сура, первый и последний аят. */
export type Passage = [surah: number, from: number, to: number]

/**
 * Дуа, которые есть в самом Коране. Храним только номера аятов:
 * текст и перевод берутся из файлов Корана, поэтому в них нельзя ошибиться отдельно.
 */
export const DUAS: { id: string; ref: Passage }[] = [
  { id: 'fatiha', ref: [1, 1, 7] },
  { id: 'bothWorlds', ref: [2, 201, 201] },
  { id: 'patience', ref: [2, 250, 250] },
  { id: 'burden', ref: [2, 286, 286] },
  { id: 'hearts', ref: [3, 8, 8] },
  { id: 'forgiveSins', ref: [3, 147, 147] },
  { id: 'adam', ref: [7, 23, 23] },
  { id: 'sufficient', ref: [9, 129, 129] },
  { id: 'prayerKeeper', ref: [14, 40, 41] },
  { id: 'parents', ref: [17, 24, 24] },
  { id: 'cave', ref: [18, 10, 10] },
  { id: 'ease', ref: [20, 25, 28] },
  { id: 'knowledge', ref: [20, 114, 114] },
  { id: 'ayyub', ref: [21, 83, 83] },
  { id: 'yunus', ref: [21, 87, 87] },
  { id: 'zakariyya', ref: [21, 89, 89] },
  { id: 'devils', ref: [23, 97, 98] },
  { id: 'mercy', ref: [23, 118, 118] },
  { id: 'family', ref: [25, 74, 74] },
  { id: 'musaNeed', ref: [28, 24, 24] },
  { id: 'gratitude', ref: [46, 15, 15] },
  { id: 'brothers', ref: [59, 10, 10] },
  { id: 'nuh', ref: [71, 28, 28] },
]

/** word — имя в арабском тексте (без огласовок, варианты через |): тест проверяет, что оно есть в отрывках. */
export const STORIES: { id: string; word: string; refs: Passage[] }[] = [
  { id: 'adam', word: 'ادم', refs: [[2, 30, 39], [7, 11, 27], [20, 115, 123]] },
  { id: 'nuh', word: 'نوح', refs: [[11, 25, 49], [23, 23, 30], [71, 1, 28]] },
  { id: 'hud', word: 'هود', refs: [[7, 65, 72], [11, 50, 60], [26, 123, 140]] },
  { id: 'salih', word: 'صلح', refs: [[7, 73, 79], [11, 61, 68], [26, 141, 159]] },
  { id: 'ibrahim', word: 'ابره', refs: [[2, 124, 132], [14, 35, 41], [21, 51, 73], [37, 83, 113]] },
  { id: 'lut', word: 'لوط', refs: [[11, 77, 83], [15, 57, 77], [26, 160, 175]] },
  { id: 'yusuf', word: 'يوسف', refs: [[12, 3, 101]] },
  { id: 'shuayb', word: 'شعيب', refs: [[7, 85, 93], [11, 84, 95]] },
  { id: 'musa', word: 'موسى', refs: [[20, 9, 98], [26, 10, 68], [28, 3, 43]] },
  { id: 'khidr', word: 'موسى', refs: [[18, 60, 82]] },
  { id: 'dawud', word: 'داود', refs: [[2, 246, 251], [38, 17, 26]] },
  { id: 'sulayman', word: 'سليمن', refs: [[27, 15, 44], [34, 12, 14], [38, 30, 40]] },
  { id: 'ayyub', word: 'ايوب', refs: [[21, 83, 84], [38, 41, 44]] },
  { id: 'yunus', word: 'يونس|ذا النون', refs: [[21, 87, 88], [37, 139, 148]] },
  { id: 'zakariyya', word: 'زكريا', refs: [[3, 38, 41], [19, 2, 15]] },
  { id: 'maryam', word: 'مريم', refs: [[3, 42, 60], [19, 16, 36]] },
  { id: 'cave', word: 'الكهف', refs: [[18, 9, 26]] },
  { id: 'dhulqarnayn', word: 'القرنين', refs: [[18, 83, 98]] },
  { id: 'luqman', word: 'لقمن', refs: [[31, 12, 19]] },
  { id: 'qarun', word: 'قرون', refs: [[28, 76, 82]] },
  { id: 'elephant', word: 'الفيل', refs: [[105, 1, 5]] },
]
