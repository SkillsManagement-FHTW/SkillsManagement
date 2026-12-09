export type SurveyQuestionType = 'text' | 'single_choice' | 'multiple_choice';

export interface SurveyDraftQuestion {
  text: string;
  type: SurveyQuestionType;
  options: string[];
  required: boolean;
}

export interface SurveyDraft {
  id: string;
  title: string;
  description: string;
  deadline: string;
  questions: SurveyDraftQuestion[];
  status: 'draft';
  createdAt: string;
}
