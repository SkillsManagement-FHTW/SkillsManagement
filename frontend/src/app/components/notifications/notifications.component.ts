import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TranslateModule } from "@ngx-translate/core";

import { NotificationsDemoService } from "../../core/services/notifications-demo/notifications-demo.service";
import { NotificationDisplay } from "../../models/notification-display.model";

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

  constructor(private notificationsDemoService: NotificationsDemoService) {
    this.notifications$ = this.notificationsDemoService.notifications$;
    this.pendingCount$ = this.notificationsDemoService.pendingCount$;
  }

  selectNotification(notification: NotificationDisplay): void {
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

    this.notificationsDemoService.updateProgress(
      this.selectedNotification.id,
      "read",
    );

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

    this.notificationsDemoService.updateNotification(updatedNotification);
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

    this.notificationsDemoService.updateNotification(updatedNotification);
    this.selectedNotification = updatedNotification;
  }
}
