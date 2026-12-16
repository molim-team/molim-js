/**
 * بيانات مكتبة مُلم — تُقرأ من public/data/library.json
 * ليتمكن الداش بورد الموحد من تعديلها وإضافة أدلة وتصنيفات جديدة مباشرة.
 */
import libraryJson from '../../../public/data/library.json';

export const LIBRARY_CATEGORIES = libraryJson.categories || [];
export const LIBRARY_GUIDES = libraryJson.guides || [];

export const LIBRARY_STATS = {
  availableCount: LIBRARY_GUIDES.filter((guide) => guide.available).length,
  categoryCount: Math.max(0, LIBRARY_CATEGORIES.length - 1),
};
