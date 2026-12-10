import mongoose from 'mongoose'
import * as notificationService from '../services/notification.service.js'
import roleEnum from '../models/enums/role.enum.js'
import competenceFieldEnum from '../models/enums/competence.field.enum.js'

export const getNotificationsForCurrentUser = async (req, res) => {
    try {
        const notifications = await notificationService.getNotificationsForUser(req.user.id)
        res.status(200).json(notifications)
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch notifications', error: error.message })
    }
}

export const markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid notification ID' })
        }

        const notification = await notificationService.markNotificationAsRead(id, req.user.id)

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' })
        }

        res.status(200).json(notification)
    } catch (error) {
        res.status(500).json({ message: 'Failed to mark notification as read', error: error.message })
    }
}

const validateInformation = (data) => {
    if (!String(data.title || '').trim()) return 'Title is required'
    if (!String(data.description || '').trim()) return 'Description is required'
    const audience = data.targetAudience
    if (!audience || !['selected_users', 'competence_field', 'role', 'all_lecturers'].includes(audience.mode)) return 'A valid target audience is required'
    if (audience.mode === 'selected_users' && (!Array.isArray(audience.userIds) || audience.userIds.some(id => !mongoose.Types.ObjectId.isValid(id)))) return 'Target audience user IDs are invalid'
    if (audience.mode === 'competence_field' && !Object.values(competenceFieldEnum).includes(audience.competenceField)) return 'Target audience competence field is invalid'
    if (audience.mode === 'role' && !Object.values(roleEnum).includes(audience.role)) return 'Target audience role is invalid'
    return null
}

export const createInformationNotification = async (req, res) => {
    try {
        const validationError = validateInformation(req.body)
        if (validationError) return res.status(400).json({ message: validationError })
        const information = await notificationService.createInformation({ ...req.body, createdBy: req.user.id })
        if (!information) return res.status(400).json({ message: 'Target audience contains no active users' })
        res.status(201).json(information)
    } catch (error) { res.status(500).json({ message: 'Failed to create information notification', error: error.message }) }
}

export const getInformationNotificationStatus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.groupId)) return res.status(400).json({ message: 'Invalid information group ID' })
        const notifications = await notificationService.getInformationStatus(req.params.groupId)
        if (!notifications.length) return res.status(404).json({ message: 'Information notification not found' })
        if (notifications[0].createdBy && String(notifications[0].createdBy) !== req.user.id && req.user.role !== roleEnum.ADMIN) return res.status(403).json({ message: 'Not allowed to view notification status' })
        res.status(200).json(notifications)
    } catch (error) { res.status(500).json({ message: 'Failed to fetch information status', error: error.message }) }
}

export const getInformationGroupsForCurrentUser = async (req, res) => {
    try {
        const creatorId = req.user.role === roleEnum.ADMIN ? null : req.user.id
        const groups = await notificationService.getInformationGroupsForCreator(creatorId)
        res.status(200).json(groups)
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch information history', error: error.message })
    }
}
