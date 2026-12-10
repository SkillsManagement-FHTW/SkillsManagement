import express from 'express'
import { authenticateToken, authorizeRole } from '../middleware/auth.middleware.js'
import roleEnum from '../models/enums/role.enum.js'
import {
    getAllSurveys,
    getSurveyById,
    createSurvey,
    updateSurvey,
    deleteSurvey,
    publishSurvey,
    closeSurvey,
    getPublishedSurveysForCurrentUser,
    getSurveyForCurrentUser,
    submitSurveyResponse,
    getSurveyResponses
} from '../controllers/survey.controller.js'

const router = express.Router()
const managersOnly = authorizeRole([roleEnum.ADMIN, roleEnum.COMPETENCE_LEADER])
const lecturersOnly = authorizeRole([roleEnum.LECTURER])

router.use(authenticateToken)
router.get('/available', lecturersOnly, getPublishedSurveysForCurrentUser)
router.get('/available/:id', lecturersOnly, getSurveyForCurrentUser)
router.post('/:id/responses', lecturersOnly, submitSurveyResponse)
router.get('/:id/responses', managersOnly, getSurveyResponses)
router.get('/', managersOnly, getAllSurveys)
router.get('/:id', managersOnly, getSurveyById)
router.post('/', managersOnly, createSurvey)
router.put('/:id', managersOnly, updateSurvey)
router.delete('/:id', managersOnly, deleteSurvey)
router.post('/:id/publish', managersOnly, publishSurvey)
router.post('/:id/close', managersOnly, closeSurvey)

export default router
