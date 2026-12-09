import mongoose from 'mongoose'

const notificationModel = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    survey: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Survey',
        default: null
    },
    type: {
        type: String,
        enum: ['survey', 'info'],
        required: true
    },
    category: {
        type: String,
        enum: ['action_required', 'just_read'],
        default: 'just_read',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    deadline: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['open', 'read', 'expired'],
        default: 'open'
    }
}, { timestamps: true })

export default mongoose.model('Notification', notificationModel)
