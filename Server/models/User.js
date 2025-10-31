const mongoose = require('mongoose');

// User Schema
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    lastName: {
        type: String,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        validate: {
            validator: function(password) {
                // At least 1 uppercase letter, 1 number, 1 special character
                const hasUpperCase = /[A-Z]/.test(password);
                const hasNumber = /\d/.test(password);
                const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
                return hasUpperCase && hasNumber && hasSpecialChar;
            },
            message: 'Password must contain at least 1 uppercase letter, 1 number, and 1 special character'
        }
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    avatar: {
        type: String,
        default: function() {
            // Generate a default avatar using UI Avatars service
            const fullName = [this.firstName, this.lastName].filter(Boolean).join(' ').trim();
            const nameForAvatar = fullName || this.username;
            return `https://ui-avatars.com/api/?name=${encodeURIComponent(nameForAvatar)}&background=2ecc71&color=fff&size=200`;
        }
    }
}, {
    timestamps: true // Adds createdAt and updatedAt fields
});

// Create and export User model
module.exports = mongoose.model('User', userSchema);
