import Survey from '../models/survey.model.js'

const isAdmin = (user) => String(user.role).toLowerCase() === 'admin'

export const findAllSurveys = (user) =>
    Survey.find(isAdmin(user) ? {} : { createdBy: user.id })
        .sort({ createdAt: -1 })
        .populate('createdBy', 'username firstName lastName')
        .populate('recipients', 'username firstName lastName email')

export const findPublishedSurveysForRecipient = (userId) =>
    Survey.find({ status: 'published', recipients: userId })
        .select('-responses')
        .sort({ publishedAt: -1 })

export const findSurveyForRecipient = (surveyId, userId) =>
    Survey.findOne({ _id: surveyId, status: 'published', recipients: userId })
        .select('-responses')

export const submitResponse = async (surveyId, respondent, answers) => {
    const survey = await Survey.findOne({
        _id: surveyId,
        status: 'published',
        recipients: respondent,
        deadline: { $gt: new Date() }
    })
    if (!survey) return null
    if (survey.responses.some(response => response.respondent.equals(respondent))) {
        return { alreadyResponded: true }
    }
    survey.responses.push({ respondent, answers, submittedAt: new Date() })
    await survey.save()
    return { submittedAt: survey.responses.at(-1).submittedAt }
}

export const findSurveyResponses = (surveyId) =>
    Survey.findById(surveyId).select('createdBy anonymous responses').populate('responses.respondent', 'username firstName lastName')

export const findSurveyById = (surveyId) =>
    Survey.findById(surveyId)
        .populate('createdBy', 'username firstName lastName')
        .populate('recipients', 'username firstName lastName email')

export const createSurvey = (surveyData) =>
    new Survey(surveyData).save()

export const updateSurvey = (surveyId, user, updateData) =>
    Survey.findOneAndUpdate(isAdmin(user) ? { _id: surveyId } : { _id: surveyId, createdBy: user.id, status: 'draft' }, updateData, {
        new: true,
        runValidators: true
    })
        .populate('createdBy', 'username firstName lastName')
        .populate('recipients', 'username firstName lastName email')

export const deleteSurvey = (surveyId, user) =>
    Survey.findOneAndDelete(isAdmin(user) ? { _id: surveyId } : { _id: surveyId, createdBy: user.id, status: 'draft' })

export const publishSurvey = (surveyId, user) =>
    Survey.findOneAndUpdate(
        isAdmin(user) ? { _id: surveyId, status: 'draft' } : { _id: surveyId, createdBy: user.id, status: 'draft' },
        { status: 'published', publishedAt: new Date() },
        { new: true, runValidators: true }
    )
        .populate('recipients', 'username firstName lastName email')
