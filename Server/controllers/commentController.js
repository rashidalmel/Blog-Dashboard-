const Comment = require('../models/Comment');
const Post = require('../models/Post');

// Get all comments for a specific post
const getCommentsByPost = async (req, res) => {
    try {
        const { postId } = req.params;

        const comments = await Comment.find({ post: postId })
            // do not include username or names in API responses
            .populate('author', 'avatar')
            .sort({ createdAt: -1 });

        res.json({
            message: 'Comments retrieved successfully',
            count: comments.length,
            comments
        });
    } catch (error) {
        console.error('Get comments error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Create a new comment
const createComment = async (req, res) => {
    try {
        const { postId } = req.params;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comment = new Comment({
            content: content.trim(),
            author: req.user.id,
            post: postId
        });

    const savedComment = await comment.save();
    await savedComment.populate('author', 'avatar');

        res.status(201).json({
            message: 'Comment created successfully',
            comment: savedComment
        });
    } catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Update a comment
const updateComment = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({ message: 'Comment content is required' });
        }

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You can only edit your own comments' });
        }

        comment.content = content.trim();
    const updatedComment = await comment.save();
    await updatedComment.populate('author', 'avatar');

        res.json({
            message: 'Comment updated successfully',
            comment: updatedComment
        });
    } catch (error) {
        console.error('Update comment error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get all comments (admin only)
const getAllComments = async (req, res) => {
    try {
        if (!req.user || req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden' });
        }

        const comments = await Comment.find({})
            .populate('author', 'avatar')
            .populate('post', 'title')
            .sort({ createdAt: -1 });

        res.json({
            message: 'All comments retrieved successfully',
            count: comments.length,
            comments
        });
    } catch (error) {
        console.error('Get all comments error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Delete a comment
const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        if (comment.author.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'You can only delete your own comments' });
        }

        await Comment.findByIdAndDelete(commentId);

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error('Delete comment error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    getCommentsByPost,
    createComment,
    updateComment,
    deleteComment,
    getAllComments
};
