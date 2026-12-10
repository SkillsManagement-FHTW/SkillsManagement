import * as notificationRepository from '../repositories/notification.repository.js'
import mongoose from 'mongoose'
import { resolveAudience } from '../repositories/survey.repository.js'

export const getNotificationsForUser = async (userId) =>
    notificationRepository.findNotificationsForUser(userId)

export const markNotificationAsRead = async (notificationId, userId) =>
    notificationRepository.markNotificationAsRead(notificationId, userId)

// Used later by survey and information sending workflows.
export const createNotification = async (notificationData) =>
    notificationRepository.createNotification(notificationData)

export const expireNotificationsForSurvey = (surveyId) =>
    notificationRepository.expireNotificationsForSurvey(surveyId)

export const createInformation = async ({ title, description, targetAudience, recipients, createdBy }) => {
    const audience = await resolveAudience({ targetAudience, recipients })
    if (!audience.length) return null

    const groupId = new mongoose.Types.ObjectId()
    const notifications = await notificationRepository.createNotifications(audience.map(user => ({
        groupId,
        createdBy,
        recipient: user._id,
        type: 'info',
        category: 'just_read',
        title,
        description,
        status: 'open'
    })))

    return { groupId, notifications }
}

export const getInformationStatus = (groupId) =>
    notificationRepository.findInformationStatus(groupId)

export const getInformationGroupsForCreator = async (createdBy = null) => {
    const notifications = await notificationRepository.findInformationGroupsForCreator(createdBy)
    const groups = new Map()

    notifications.forEach(notification => {
        const key = String(notification.groupId)
        if (!groups.has(key)) {
            groups.set(key, {
                groupId: key,
                title: notification.title,
                description: notification.description,
                createdAt: notification.createdAt,
                recipients: []
            })
        }
        groups.get(key).recipients.push({
            _id: notification._id,
            status: notification.status,
            recipient: notification.recipient,
            createdAt: notification.createdAt
        })
    })

    return [...groups.values()]
}
