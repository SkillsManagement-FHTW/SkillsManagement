import mongoose from 'mongoose'
import * as surveyService from '../services/survey.service.js'
import roleEnum from '../models/enums/role.enum.js'
import competenceFieldEnum from '../models/enums/competence.field.enum.js'

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(value)

const validateQuestions = (questions) => {
    if (questions === undefined) return null
    if (!Array.isArray(questions)) return 'Questions must be an array'

    for (const question of questions) {
        if (!question.text || !question.type) return 'Every question needs text and type'
        if (['single_choice', 'multiple_choice'].includes(question.type)
            && (!Array.isArray(question.options) || question.options.length === 0)) {
            return 'Choice questions need at least one option'
        }
    }

    return null
}
const validateSurveyData = (data) => {
    if (data.title !== undefined && !String(data.title).trim()) {
        return 'Title is required'
    }

    const questionError = validateQuestions(data.questions)
    if (questionError) return questionError

    if (data.recipients !== undefined) {
        if (!Array.isArray(data.recipients)
            || data.recipients.some(recipient => !isObjectId(recipient))) {
            return 'Recipients must be an array of valid user IDs'
        }
    }

    if (data.targetAudience !== undefined) {
        const audience = data.targetAudience
        const modes = ['selected_users', 'competence_field', 'role', 'all_lecturers']
        if (!modes.includes(audience.mode)) return 'Invalid target audience mode'
        if (audience.mode === 'selected_users' && audience.userIds !== undefined
            && (!Array.isArray(audience.userIds) || audience.userIds.some(userId => !isObjectId(userId)))) {
            return 'Target audience user IDs are invalid'
        }
        if (audience.mode === 'competence_field' && !Object.values(competenceFieldEnum).includes(audience.competenceField)) {
            return 'Target audience competence field is invalid'
        }
        if (audience.mode === 'role' && !Object.values(roleEnum).includes(audience.role)) {
            return 'Target audience role is invalid'
        }
    }

    return null
}
export const getAllSurveys = async (req, res) => {
    try {
        res.status(200).json(await surveyService.getAllSurveys(req.user))
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch surveys', error: error.message })
    }
}

export const getSurveyById = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid survey ID' })
        }

        const survey = await surveyService.getSurveyById(req.params.id)
        if (!survey) return res.status(404).json({ message: 'Survey not found' })
        if (req.user.role !== roleEnum.ADMIN && String(survey.createdBy?._id ?? survey.createdBy) !== req.user.id) return res.status(404).json({ message: 'Survey not found' })

        res.status(200).json(survey)
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch survey', error: error.message })
    }
}

export const createSurvey = async (req, res) => {
    try {
        const validationError = validateSurveyData(req.body)
        if (validationError) return res.status(400).json({ message: validationError })
        if (req.body.status && req.body.status !== 'draft') return res.status(400).json({ message: 'Surveys must be created as drafts' })

        const survey = await surveyService.createSurvey(req.body, req.user.id)
        res.status(201).json(survey)
    } catch (error) {
        res.status(400).json({ message: 'Failed to create survey', error: error.message })
    }
}

export const updateSurvey = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid survey ID' })
        }

        const validationError = validateSurveyData(req.body)
        if (validationError) return res.status(400).json({ message: validationError })
        if (req.body.status || req.body.createdBy || req.body.responses || req.body.publishedAt) return res.status(400).json({ message: 'System-managed fields cannot be updated directly' })

        const survey = await surveyService.updateSurvey(req.params.id, req.user, req.body)
        if (!survey) return res.status(404).json({ message: 'Survey not found' })

        res.status(200).json(survey)
    } catch (error) {
        res.status(400).json({ message: 'Failed to update survey', error: error.message })
    }
}

export const deleteSurvey = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid survey ID' })
        }

        const deleted = await surveyService.deleteSurvey(req.params.id, req.user)
        if (!deleted) return res.status(404).json({ message: 'Survey not found' })

        res.status(200).json({ message: 'Survey deleted successfully' })
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete survey', error: error.message })
    }
}

export const publishSurvey = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid survey ID' })
        }

        const draft = await surveyService.getSurveyById(req.params.id)
        if (draft && req.user.role !== roleEnum.ADMIN && String(draft.createdBy?._id ?? draft.createdBy) !== req.user.id) return res.status(404).json({ message: 'Draft survey not found' })
        const survey = await surveyService.publishSurvey(req.params.id, req.user)
        if (survey?.error === 'empty_audience') return res.status(400).json({ message: 'Target audience contains no active users' })
        if (!survey) {
            return res.status(404).json({ message: 'Draft survey not found' })
        }

        res.status(200).json(survey)
    } catch (error) {
        res.status(500).json({ message: 'Failed to publish survey', error: error.message })
    }
}

export const closeSurvey = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid survey ID' })
        const survey = await surveyService.closeSurvey(req.params.id, req.user)
        if (!survey) return res.status(404).json({ message: 'Published survey not found' })
        res.status(200).json(survey)
    } catch (error) { res.status(500).json({ message: 'Failed to close survey', error: error.message }) }
}

export const getPublishedSurveysForCurrentUser = async (req, res) => {
    try { res.status(200).json(await surveyService.getPublishedSurveysForRecipient(req.user.id)) }
    catch (error) { res.status(500).json({ message: 'Failed to fetch available surveys', error: error.message }) }
}

export const getSurveyForCurrentUser = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid survey ID' })
        const survey = await surveyService.getSurveyForRecipient(req.params.id, req.user.id)
        if (!survey) return res.status(404).json({ message: 'Survey not found' })
        res.status(200).json(survey)
    } catch (error) { res.status(500).json({ message: 'Failed to fetch survey', error: error.message }) }
}

export const submitSurveyResponse = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid survey ID' })
        if (!Array.isArray(req.body.answers) || req.body.answers.some(answer => !answer?.questionId || !Object.hasOwn(answer, 'value'))) return res.status(400).json({ message: 'Answers must include questionId and value' })
        const validationError = await surveyService.validateResponse(req.params.id, req.body.answers)
        if (validationError) return res.status(400).json({ message: validationError })
        const result = await surveyService.submitResponse(req.params.id, req.user.id, req.body.answers)
        if (!result) return res.status(404).json({ message: 'Survey unavailable or deadline passed' })
        if (result.alreadyResponded) return res.status(409).json({ message: 'Survey already answered' })
        res.status(201).json(result)
    } catch (error) { res.status(400).json({ message: 'Failed to submit survey response', error: error.message }) }
}

export const getSurveyResponses = async (req, res) => {
    try {
        if (!isObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid survey ID' })
        const survey = await surveyService.getSurveyResponses(req.params.id)
        if (!survey) return res.status(404).json({ message: 'Survey not found' })
        if (req.user.role !== roleEnum.ADMIN && String(survey.createdBy) !== req.user.id) return res.status(403).json({ message: 'Not allowed to view responses' })
        res.status(200).json(survey.anonymous ? survey.responses.map(({ answers, submittedAt }) => ({ answers, submittedAt })) : survey.responses)
    } catch (error) { res.status(500).json({ message: 'Failed to fetch survey responses', error: error.message }) }
}
