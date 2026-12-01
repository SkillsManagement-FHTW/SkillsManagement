import { Injectable } from '@angular/core';
import { SurveyDraft, SurveyDraftQuestion } from '../../models/survey-draft.model';

const STORAGE_KEY = 'skills-management.survey-drafts.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSurveyQuestion(value: unknown): value is SurveyDraftQuestion {
  if (!isRecord(value)) {
    return false;
  }

  const type = value['type'];
  return typeof value['text'] === 'string'
    && (type === 'text' || type === 'single_choice' || type === 'multiple_choice')
    && Array.isArray(value['options'])
    && value['options'].every(option => typeof option === 'string')
    && typeof value['required'] === 'boolean';
}

function isSurveyDraft(value: unknown): value is SurveyDraft {
  if (!isRecord(value)) {
    return false;
  }

  return typeof value['id'] === 'string'
    && typeof value['title'] === 'string'
    && typeof value['description'] === 'string'
    && typeof value['deadline'] === 'string'
    && Array.isArray(value['questions'])
    && value['questions'].every(isSurveyQuestion)
    && value['status'] === 'draft'
    && typeof value['createdAt'] === 'string';
}

@Injectable({
  providedIn: 'root'
})
export class SurveyDraftService {
  static readonly storageKey = STORAGE_KEY;

  getDrafts(): SurveyDraft[] {
    const storedDrafts = localStorage.getItem(STORAGE_KEY);
    if (storedDrafts === null) {
      return [];
    }

    let parsedDrafts: unknown;
    try {
      parsedDrafts = JSON.parse(storedDrafts);
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error('Saved survey drafts contain invalid JSON.', { cause: error });
      }
      throw error;
    }

    if (!Array.isArray(parsedDrafts) || !parsedDrafts.every(isSurveyDraft)) {
      throw new Error('Saved survey drafts have an unexpected format.');
    }

    return parsedDrafts;
  }

  saveDraft(draft: Omit<SurveyDraft, 'id' | 'status' | 'createdAt'>): SurveyDraft[] {
    const savedDraft: SurveyDraft = {
      ...draft,
      id: crypto.randomUUID(),
      status: 'draft',
      createdAt: new Date().toISOString()
    };
    const drafts = [savedDraft, ...this.getDrafts()];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    return drafts;
  }
}
