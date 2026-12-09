import { TestBed } from '@angular/core/testing';
import { SurveyDraftService } from './survey-draft.service';

describe('SurveyDraftService', () => {
  let service: SurveyDraftService;

  beforeEach(() => {
    localStorage.removeItem(SurveyDraftService.storageKey);
    TestBed.configureTestingModule({});
    service = TestBed.inject(SurveyDraftService);
  });

  afterEach(() => {
    localStorage.removeItem(SurveyDraftService.storageKey);
  });

  it('stores a local draft and reads it back', () => {
    const drafts = service.saveDraft({
      title: 'Kompetenzbedarf',
      description: 'Kurzbeschreibung',
      deadline: '2099-12-31',
      questions: [{
        text: 'Welche Kompetenzen sind wichtig?',
        type: 'text',
        options: [],
        required: true
      }]
    });

    expect(drafts).toHaveSize(1);
    expect(drafts[0].status).toBe('draft');
    expect(service.getDrafts()).toEqual(drafts);
  });

  it('reports malformed locally stored data instead of silently ignoring it', () => {
    localStorage.setItem(SurveyDraftService.storageKey, '{invalid');

    expect(() => service.getDrafts()).toThrowError('Saved survey drafts contain invalid JSON.');
  });
});
