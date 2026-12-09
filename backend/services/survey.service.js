import * as surveyRepository from '../repositories/survey.repository.js'
import { createNotification, expireNotificationsForSurvey } from './notification.service.js'

export const getAllSurveys = (user) => surveyRepository.findAllSurveys(user)

export const getSurveyById = (surveyId) => surveyRepository.findSurveyById(surveyId)

export const getPublishedSurveysForRecipient = (userId) => surveyRepository.findPublishedSurveysForRecipient(userId)

export const getSurveyForRecipient = (surveyId, userId) => surveyRepository.findSurveyForRecipient(surveyId, userId)

export const submitResponse = (surveyId, userId, answers) => surveyRepository.submitResponse(surveyId, userId, answers)

export const getSurveyResponses = (surveyId) => surveyRepository.findSurveyResponses(surveyId)

export const createSurvey = (surveyData, createdBy) =>
    surveyRepository.createSurvey({ ...surveyData, createdBy })

export const updateSurvey = (surveyId, user, updateData) =>
    surveyRepository.updateSurvey(surveyId, user, updateData)

export const deleteSurvey = (surveyId, user) => surveyRepository.deleteSurvey(surveyId, user)

export const publishSurvey = async (surveyId, user) => {
    const draft = await surveyRepository.findSurveyById(surveyId)
    if (!draft) return null
    const recipients = await surveyRepository.resolveAudience(draft)
    if (!recipients.length) return { error: 'empty_audience' }
    const publishedSurvey = await surveyRepository.publishSurvey(surveyId, user)

    if (!publishedSurvey) {
        return null
    }

    await surveyRepository.setRecipients(surveyId, recipients.map(recipient => recipient._id))
    const survey = await surveyRepository.findSurveyById(surveyId)

    await Promise.all(survey.recipients.map(recipient =>
        createNotification({
            recipient: recipient._id,
            survey: survey._id,
            type: 'survey',
            category: 'action_required',
            title: survey.title,
            description: survey.description || 'Eine neue Umfrage ist verfügbar.',
            deadline: survey.deadline,
            status: 'open'
        })
    ))

    return survey
}

export const closeSurvey = async (surveyId, user) => {
    const survey = await surveyRepository.closeSurvey(surveyId, user)
    if (survey) await expireNotificationsForSurvey(surveyId)
    return survey
}

export const validateResponse = async (surveyId, answers) => {
    const survey = await surveyRepository.findSurveyById(surveyId)
    if (!survey) return 'Survey not found'
    if (new Set(answers.map(answer => String(answer.questionId))).size !== answers.length) return 'Duplicate answers are not allowed'
    const byId = new Map(answers.map(answer => [String(answer.questionId), answer.value]))
    for (const question of survey.questions) {
        const value = byId.get(String(question._id))
        if (question.required && (value === undefined || value === '' || (Array.isArray(value) && value.length === 0))) return `Answer required for question ${question._id}`
        if (value === undefined) continue
        if (question.type === 'single_choice' && (!question.options.includes(value) || typeof value !== 'string')) return 'Invalid single-choice answer'
        if (question.type === 'multiple_choice' && (!Array.isArray(value) || value.some(option => !question.options.includes(option)))) return 'Invalid multiple-choice answer'
        if (question.type === 'text' && typeof value !== 'string') return 'Text answers must be strings'
        if (question.type === 'skill') return 'Skill questions are not supported yet'
    }
    if (answers.some(answer => !survey.questions.some(question => String(question._id) === String(answer.questionId)))) return 'Answer references an unknown question'
    return null
}
