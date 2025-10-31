require('dotenv').config();

module.exports = {
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/angularnode',
    JWT_SECRET: process.env.JWT_SECRET || 'your-secret-key-here',
    PORT: process.env.PORT || 3000,
    
    // Admin configuration
    ADMIN_EMAILS: process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(',').map(e => e.trim().toLowerCase()) : ['admin@gmail.com'],
    ADMIN_USERNAMES: process.env.ADMIN_USERNAMES ? process.env.ADMIN_USERNAMES.split(',').map(u => u.trim().toLowerCase()) : ['admin'],
    
    // Helper function to check if user should be admin
    isAdminUser: function(email, username) {
        const emailLower = email?.toLowerCase();
        const usernameLower = username?.toLowerCase();
        return this.ADMIN_EMAILS.includes(emailLower) || this.ADMIN_USERNAMES.includes(usernameLower);
    }
};
