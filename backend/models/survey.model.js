import mongoose from 'mongoose'
import roleEnum from './enums/role.enum.js'
import competenceFieldEnum from './enums/competence.field.enum.js'

const questionSchema = new mongoose.Schema({
    text: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['text', 'single_choice', 'multiple_choice', 'skill'],
        required: true
    },
    options: {
        type: [String],
        default: []
    },
    required: {
        type: Boolean,
        default: false
    }
}, { _id: true })

const surveyModel = new mongoose.Schema({
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    questions: {
        type: [questionSchema],
        default: []
    },
    deadline: {
        type: Date,
        default: null
    },
    anonymous: {
        type: Boolean,
        default: false
    },
    recipients: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    targetAudience: {
        mode: {
            type: String,
            enum: ['selected_users', 'competence_field', 'role', 'all_lecturers'],
            default: 'selected_users'
        },
        userIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        competenceField: { type: String, enum: Object.values(competenceFieldEnum) },
        role: { type: String, enum: Object.values(roleEnum) }
    },
    responses: [{
        respondent: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        answers: [{
            questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
            value: { type: mongoose.Schema.Types.Mixed, required: true }
        }],
        submittedAt: { type: Date, default: Date.now }
    }],
    status: {
        type: String,
        enum: ['draft', 'published', 'closed'],
        default: 'draft'
    },
    publishedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true })

export default mongoose.model('Survey', surveyModel)
