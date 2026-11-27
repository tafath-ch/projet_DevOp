const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        destinataire: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        type: { type: String, enum: ['alerte', 'info'], default: 'info' },
        message: { type: String, required: true, trim: true },
        lue: { type: Boolean, default: false }
    },
    { collection: 'notifications', timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Notification', notificationSchema);