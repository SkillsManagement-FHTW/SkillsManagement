import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SurveyService } from '../../../core/services/survey/survey.service';
import { SurveyDraft } from '../../../models/survey-draft.model';
import { InformationGroupStatus, InformationService } from '../../../core/services/information/information.service';

@Component({
  selector: 'app-survey-results',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="survey-results">
      <h1>Kommunikationsauswertung</h1>
      <p *ngIf="error" role="alert">{{ error }}</p>
      <section class="results-section">
      <h2>Survey-Antworten</h2>
      <label>Survey auswählen
        <select [value]="selectedId" (change)="select($any($event.target).value)">
          <option value="">Bitte auswählen</option>
          <option *ngFor="let survey of surveys" [value]="survey._id">{{ survey.title }}</option>
        </select>
      </label>
      <p *ngIf="selectedId && responses.length === 0">Noch keine Antworten vorhanden.</p>
      <section *ngFor="let response of responses; let index = index" class="response-card">
        <h2>Antwort {{ index + 1 }}</h2>
        <p *ngIf="response.respondent">Von: {{ respondentName(response.respondent) }}</p>
        <p>Abgegeben: {{ response.submittedAt | date:'dd.MM.yyyy HH:mm' }}</p>
        <dl><ng-container *ngFor="let answer of response.answers">
          <dt>{{ questionText(answer.questionId) }}</dt><dd>{{ answer.value }}</dd>
        </ng-container></dl>
      </section>
      </section>
      <section class="results-section information-results">
        <h2>Informationsstatus</h2>
        <p *ngIf="informationGroups.length === 0">Noch keine Informationen versendet.</p>
        <article *ngFor="let information of informationGroups" class="information-card">
          <h3>{{ information.title }}</h3>
          <p>{{ information.description }}</p>
          <p class="date">Gesendet: {{ information.createdAt | date:'dd.MM.yyyy HH:mm' }}</p>
          <ul>
            <li *ngFor="let recipient of information.recipients">
              {{ respondentName(recipient.recipient) }}:
              <strong>{{ recipient.status === 'read' ? 'Gelesen' : 'Offen' }}</strong>
            </li>
          </ul>
        </article>
      </section>
    </main>
  `,
  styles: [`.survey-results{max-width:900px;margin:2rem auto;padding:1rem}.results-section{margin:2rem 0}.survey-results select{display:block;margin:.5rem 0 1.5rem;padding:.5rem}.response-card,.information-card{border:1px solid #ddd;padding:1rem;margin:1rem 0}.information-card ul{padding-left:1.25rem}.information-card strong{margin-left:.35rem}.date{color:#666}dt{font-weight:600;margin-top:.5rem}dd{margin-left:0}`]
})
export class SurveyResultsComponent implements OnInit {
  surveys: SurveyDraft[] = [];
  responses: Array<{ respondent?: unknown; answers: Array<{ questionId: string; value: unknown }>; submittedAt: string }> = [];
  selectedId = '';
  informationGroups: InformationGroupStatus[] = [];
  error = '';

  constructor(private readonly surveyService: SurveyService, private readonly informationService: InformationService) {}

  ngOnInit(): void {
    this.surveyService.getMine().subscribe({
      next: surveys => this.surveys = surveys,
      error: error => this.error = error?.error?.message || 'Surveys konnten nicht geladen werden.'
    });
    this.informationService.getMine().subscribe({
      next: groups => this.informationGroups = groups,
      error: error => this.error = error?.error?.message || 'Informationsstatus konnte nicht geladen werden.'
    });
  }

  select(id: string): void {
    this.selectedId = id;
    this.responses = [];
    if (!id) return;
    this.surveyService.getResponses(id).subscribe({
      next: responses => this.responses = responses,
      error: error => this.error = error?.error?.message || 'Antworten konnten nicht geladen werden.'
    });
  }

  respondentName(respondent: unknown): string {
    const user = respondent as { firstName?: string; lastName?: string; username?: string };
    return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Unbekannt';
  }

  questionText(questionId: string): string {
    const survey = this.surveys.find(item => item._id === this.selectedId);
    return survey?.questions.find(question => question._id === questionId)?.text || questionId;
  }
}
