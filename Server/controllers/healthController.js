const User = require('../models/User');

// Health check endpoint
const healthCheck = async (req, res) => {
    try {
        const usersCount = await User.countDocuments();
        res.json({ 
            message: 'Server is running', 
            database: 'MongoDB',
            usersCount: usersCount,
            status: 'healthy'
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Server is running but database connection failed',
            status: 'unhealthy',
            error: error.message
        });
    }
};

module.exports = {
    healthCheck
};
