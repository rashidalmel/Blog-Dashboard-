const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { JWT_SECRET } = require('../middleware/auth');

// Register user
const register = async (req, res) => {
    try {
        const { firstName, lastName, username, email, password } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        if (username.length < 3) {
            return res.status(400).json({ message: 'Username must be at least 3 characters long' });
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new user in MongoDB
        const newUser = new User({
            firstName,
            lastName,
            username,
            email,
            password: hashedPassword
        });

        // Save user to database
        const savedUser = await newUser.save();

        // Generate JWT token
        const token = jwt.sign(
            { id: savedUser._id, email: savedUser.email, username: savedUser.username, role: savedUser.role, firstName: savedUser.firstName, lastName: savedUser.lastName },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Return user data (without password) and token
        const userResponse = {
            id: savedUser._id,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            username: savedUser.username,
            email: savedUser.email,
            role: savedUser.role,
            avatar: savedUser.avatar
        };

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Registration error:', error);
        
        // Handle MongoDB duplicate key errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                message: `User with this ${field} already exists` 
            });
        }
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                message: messages.join(', ') 
            });
        }
        
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ message: 'Username/Email and password are required' });
        }

        // Find user by email OR username in MongoDB
        const user = await User.findOne({
            $or: [
                { email: email.toLowerCase() },
                { username: email }
            ]
        });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials. Please check your username/email and password.' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials. Please check your username/email and password.' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id, email: user.email, username: user.username, role: user.role, firstName: user.firstName, lastName: user.lastName },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Return user data (without password) and token
        const userResponse = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            email: user.email,
            role: user.role,
            avatar: user.avatar
        };

        res.json({
            message: 'Login successful',
            token,
            user: userResponse
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get current user
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const userResponse = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            email: user.email,
            role: user.role,
            avatar: user.avatar
        };

        res.json({ user: userResponse });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get all users
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).sort({ createdAt: -1 });
        
        const usersResponse = users.map(user => ({
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            password: user.password, // This is a bcrypt hash, not plain text
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        }));

        res.json({ 
            message: 'Users retrieved successfully',
            count: usersResponse.length,
            users: usersResponse 
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Logout (optional - mainly for client-side token removal)
const logout = (req, res) => {
    res.json({ message: 'Logout successful' });
};

// Update user avatar
const updateAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Delete old avatar file if it exists and is not a default URL
        if (user.avatar && !user.avatar.includes('ui-avatars.com')) {
            const fs = require('fs');
            const path = require('path');
            const oldAvatarPath = path.join(__dirname, '../uploads/avatars', path.basename(user.avatar));
            if (fs.existsSync(oldAvatarPath)) {
                fs.unlinkSync(oldAvatarPath);
            }
        }

        // Update user avatar with new file path
        const avatarUrl = `/uploads/avatars/${req.file.filename}`;
        user.avatar = avatarUrl;
        await user.save();

        res.json({
            message: 'Avatar updated successfully',
            avatar: user.avatar
        });
    } catch (error) {
        console.error('Update avatar error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update profile info (firstName, lastName, username, email)
const updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, username, email } = req.body;

        const user = await User.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Uniqueness checks only if fields are changing
        if (username && username !== user.username) {
            const existingUsername = await User.findOne({ username });
            if (existingUsername && existingUsername._id.toString() !== user._id.toString()) {
                return res.status(400).json({ message: 'Username is already taken' });
            }
        }

        if (email && email.toLowerCase() !== user.email) {
            const existingEmail = await User.findOne({ email: email.toLowerCase() });
            if (existingEmail && existingEmail._id.toString() !== user._id.toString()) {
                return res.status(400).json({ message: 'Email is already in use' });
            }
        }

        if (typeof firstName !== 'undefined') user.firstName = firstName;
        if (typeof lastName !== 'undefined') user.lastName = lastName;
        if (typeof username !== 'undefined') user.username = username;
        if (typeof email !== 'undefined') user.email = email.toLowerCase();

        const saved = await user.save();

        const userResponse = {
            id: saved._id,
            firstName: saved.firstName,
            lastName: saved.lastName,
            username: saved.username,
            email: saved.email,
            role: saved.role,
            avatar: saved.avatar
        };

        res.json({ message: 'Profile updated successfully', user: userResponse });
    } catch (error) {
        console.error('Update profile error:', error);
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Admin: create a new user
const adminCreateUser = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const { firstName, lastName, username, email, password, role } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        if (username.length < 3) {
            return res.status(400).json({ message: 'Username must be at least 3 characters long' });
        }

        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new user in MongoDB
        const newUser = new User({
            firstName,
            lastName,
            username,
            email,
            password: hashedPassword,
            role: role || 'user' // Use provided role or default to 'user'
        });

        // Save user to database
        const savedUser = await newUser.save();

        // Return user data (without password)
        const userResponse = {
            id: savedUser._id,
            firstName: savedUser.firstName,
            lastName: savedUser.lastName,
            username: savedUser.username,
            email: savedUser.email,
            role: savedUser.role,
            avatar: savedUser.avatar
        };

        res.status(201).json({
            message: 'User created successfully',
            user: userResponse
        });

    } catch (error) {
        console.error('Admin create user error:', error);
        
        // Handle MongoDB duplicate key errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({ 
                message: `User with this ${field} already exists` 
            });
        }
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                message: messages.join(', ') 
            });
        }
        
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Admin: update a user by id
const adminUpdateUser = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const { id } = req.params;
        const { firstName, lastName, username, email, role } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (username && username !== user.username) {
            const existingUsername = await User.findOne({ username });
            if (existingUsername && existingUsername._id.toString() !== id) {
                return res.status(400).json({ message: 'Username is already taken' });
            }
        }

        if (email && email.toLowerCase() !== user.email) {
            const existingEmail = await User.findOne({ email: email.toLowerCase() });
            if (existingEmail && existingEmail._id.toString() !== id) {
                return res.status(400).json({ message: 'Email is already in use' });
            }
        }

        if (typeof firstName !== 'undefined') user.firstName = firstName;
        if (typeof lastName !== 'undefined') user.lastName = lastName;
        if (typeof username !== 'undefined') user.username = username;
        if (typeof email !== 'undefined') user.email = email.toLowerCase();
        if (typeof role !== 'undefined') user.role = role;

        const saved = await user.save();
        res.json({ message: 'User updated', user: {
            id: saved._id,
            firstName: saved.firstName,
            lastName: saved.lastName,
            username: saved.username,
            email: saved.email,
            role: saved.role,
            avatar: saved.avatar
        }});
    } catch (error) {
        console.error('Admin update user error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Admin: delete a user by id
const adminDeleteUser = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }
        const { id } = req.params;

        const user = await User.findByIdAndDelete(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({ message: 'User deleted' });
    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    register,
    login,
    getCurrentUser,
    getAllUsers,
    logout,
    updateAvatar,
    updateProfile,
    adminCreateUser,
    adminUpdateUser,
    adminDeleteUser
};
