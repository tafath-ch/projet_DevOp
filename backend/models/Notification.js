const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        utilisateurId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        titre: {
            type: String,
            required: true,
            trim: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            required: true,
            default: 'INFO'
        },
        lu: {
            type: Boolean,
            default: false
        },
        dateCreation: {
            type: Date,
            default: Date.now
        }
    },
    {
        collection: 'notifications',
        versionKey: false
    }
);

module.exports = mongoose.model('Notification', notificationSchema);
