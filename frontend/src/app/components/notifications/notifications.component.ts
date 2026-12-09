import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TranslateModule } from "@ngx-translate/core";
import { Router } from '@angular/router';

import { NotificationDisplay } from "../../models/notification-display.model";
import { Notification } from '../../models/notification.model';
import { LecturerNotificationsService } from '../../core/services/lecturer-notifications/lecturer-notifications.service';
import { map } from 'rxjs';

@Component({
  selector: "app-notifications",
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: "./notifications.component.html",
  styleUrls: ["./notifications.component.scss"],
})
export class NotificationsComponent {
  notifications$;
  pendingCount$;

  selectedNotification: NotificationDisplay | null = null;

  constructor(private notificationsService: LecturerNotificationsService, private router: Router) {
    this.notifications$ = this.notificationsService.notifications$.pipe(map(items => items.map(item => this.toDisplay(item))));
    this.pendingCount$ = this.notificationsService.openNotificationsCount$;
  }

  selectNotification(notification: NotificationDisplay): void {
    if (notification.action === 'survey') {
      this.router.navigate(['/surveys'], {
        queryParams: {
          ...(notification.survey ? { survey: notification.survey } : {}),
          notification: notification.id
        }
      });
      return;
    }
    this.selectedNotification = notification;
    this.surveyAnswer = "";
  }

  confirmAsRead(): void {
    if (
      !this.selectedNotification ||
      this.selectedNotification.category !== "just_read" ||
      this.selectedNotification.progress !== "unread"
    ) {
      return;
    }

    this.notificationsService.markAsRead(this.selectedNotification.id);

    this.selectedNotification = {
      ...this.selectedNotification,
      progress: "read",
    };
  }

  answerSupervision(answer: "yes" | "no"): void {
    if (
      !this.selectedNotification ||
      this.selectedNotification.action !== "thesis_supervision" ||
      this.selectedNotification.progress === "completed"
    ) {
      return;
    }

    const updatedNotification: NotificationDisplay = {
      ...this.selectedNotification,
      supervisionAnswer: answer,
      progress: "completed",
    };

    this.selectedNotification = updatedNotification;
  }

  surveyAnswer = "";

  selectSurveyAnswer(answer: string): void {
    this.surveyAnswer = answer;
  }

  submitMockSurvey(): void {
    if (
      !this.selectedNotification ||
      this.selectedNotification.action !== "survey" ||
      this.selectedNotification.progress === "completed" ||
      !this.surveyAnswer
    ) {
      return;
    }

    const updatedNotification: NotificationDisplay = {
      ...this.selectedNotification,
      progress: "completed",
    };

    this.selectedNotification = updatedNotification;
  }

  private toDisplay(notification: Notification): NotificationDisplay {
    return {
      id: notification._id,
      type: notification.type,
      survey: notification.survey,
      category: notification.type === 'survey' ? 'action_required' : 'just_read',
      action: notification.type === 'survey' ? 'survey' : 'none',
      title: notification.title,
      description: notification.description,
      deadline: notification.deadline ? String(notification.deadline) : undefined,
      progress: notification.status === 'read' ? 'read' : notification.status === 'open' ? 'unread' : 'completed'
    };
  }
}
