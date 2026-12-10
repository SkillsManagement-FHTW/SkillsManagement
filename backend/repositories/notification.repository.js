import Notification from '../models/notification.model.js'

export const findNotificationsForUser = (userId) =>
    Notification.find({ recipient: userId }).sort({ createdAt: -1 })

export const markNotificationAsRead = (notificationId, userId) =>
    Notification.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { status: 'read' },
        { new: true }
    )

export const createNotification = (notificationData) =>
    new Notification(notificationData).save()

export const createNotifications = (notificationData) =>
    Notification.insertMany(notificationData)

export const findInformationStatus = (groupId) =>
    Notification.find({ groupId })
        .sort({ createdAt: 1 })
        .populate('recipient', 'username firstName lastName email')

export const findInformationGroupsForCreator = (createdBy) =>
    Notification.find({ ...(createdBy ? { createdBy } : {}), type: 'info' })
        .sort({ createdAt: -1 })
        .populate('recipient', 'username firstName lastName email')

export const expireNotificationsForSurvey = (surveyId) =>
    Notification.updateMany({ survey: surveyId, status: 'open' }, { status: 'expired' })
