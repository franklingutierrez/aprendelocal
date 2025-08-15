
export enum ContentType {
  INFOGRAPHIC = 'Infographic',
  MANUAL = 'Manual',
  PRESENTATION = 'Presentation',
  WEBSITE = 'Website',
  FORM = 'Form',
  EXAM = 'Exam',
  SURVEY = 'Survey',
  STUDY_MATERIAL = 'Study Material',
  RESOURCE = 'Resource',
}

export interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: ContentType;
  htmlContent: string;
  password?: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  headerImage: string;
  content: ContentItem[];
}
