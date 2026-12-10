import express from 'express'
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware.js'
import roleEnum from '../models/enums/role.enum.js'
import {
    getNotificationsForCurrentUser,
    markNotificationAsRead,
    createInformationNotification,
    getInformationNotificationStatus,
    getInformationGroupsForCurrentUser
} from '../controllers/notification.controller.js'

const router = express.Router()
const lecturerOnly = authorizeRole([roleEnum.LECTURER])
const managersOnly = authorizeRole([roleEnum.ADMIN, roleEnum.COMPETENCE_LEADER])

router.get('/', authenticateToken, lecturerOnly, getNotificationsForCurrentUser)
router.patch('/:id/read', authenticateToken, lecturerOnly, markNotificationAsRead)
router.post('/information', authenticateToken, managersOnly, createInformationNotification)
router.get('/information/mine', authenticateToken, managersOnly, getInformationGroupsForCurrentUser)
router.get('/information/:groupId', authenticateToken, managersOnly, getInformationNotificationStatus)

export default router
