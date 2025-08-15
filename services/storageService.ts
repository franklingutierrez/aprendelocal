
import { Subject } from '../types';

const STORAGE_KEY = 'offlineClassroomHubData';

export const getSubjects = (): Subject[] => {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      return JSON.parse(storedData) as Subject[];
    }
  } catch (error) {
    console.error("Failed to parse subjects from localStorage", error);
  }
  return [];
};

export const saveSubjects = (subjects: Subject[]): void => {
  try {
    const dataToStore = JSON.stringify(subjects);
    localStorage.setItem(STORAGE_KEY, dataToStore);
  } catch (error) {
    console.error("Failed to save subjects to localStorage", error);
  }
};
