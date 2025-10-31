const Post = require('../models/Post');
const User = require('../models/User');
const Tag = require('../models/Tag');

// Get all posts
const getAllPosts = async (req, res) => {
  try {
    const { tag, author, published } = req.query;
    const filter = {};

    if (tag) {
      filter.tags = tag;
    }
    if (author) {
      filter.author = author;
    }
    if (published !== undefined) {
      filter.published = published === 'true';
    }

    const posts = await Post.find(filter)
  // Do not expose username, email, or names in API responses — only provide avatar
  .populate('author', 'avatar')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Posts retrieved successfully',
      count: posts.length,
      posts
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get single post by ID or slug
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Try to find by ID first, then by slug
    let post = await Post.findById(id)
  // hide username/email/names
  .populate('author', 'avatar')
      .populate('tags', 'name slug');
    
    if (!post) {
      post = await Post.findOne({ slug: id })
  .populate('author', 'avatar')
        .populate('tags', 'name slug');
    }

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views
    post.views += 1;
    await post.save();

    res.json({
      message: 'Post retrieved successfully',
      post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Create new post
const createPost = async (req, res) => {
  try {
    const { title, content, tags, published } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    // Verify tags exist if provided
    if (tags && tags.length > 0) {
      const existingTags = await Tag.find({ _id: { $in: tags } });
      if (existingTags.length !== tags.length) {
        return res.status(400).json({ message: 'One or more tags are invalid' });
      }
    }

    const newPost = new Post({
      title,
      content,
      author: req.user.id,
      tags: tags || [],
      image: req.file ? `/uploads/posts/${req.file.filename}` : null,
      published: published !== undefined ? published : true
    });

    const savedPost = await newPost.save();
    
    // Populate author and tags
  // populate saved post with only avatar (no names, username, or email)
  await savedPost.populate('author', 'avatar');
  await savedPost.populate('tags', 'name slug');

    res.status(201).json({
      message: 'Post created successfully',
      post: savedPost
    });
  } catch (error) {
    console.error('Create post error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update post
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags, published } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is author or admin
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this post' });
    }

    // Verify tags exist if provided
    if (tags && tags.length > 0) {
      const existingTags = await Tag.find({ _id: { $in: tags } });
      if (existingTags.length !== tags.length) {
        return res.status(400).json({ message: 'One or more tags are invalid' });
      }
    }

    // Update fields
    if (title) post.title = title;
    if (content) post.content = content;
    if (tags !== undefined) post.tags = tags;
    if (published !== undefined) post.published = published;
    if (req.file) {
      // Delete old image if exists
      if (post.image) {
        const fs = require('fs');
        const path = require('path');
        const oldImagePath = path.join(__dirname, '..', post.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      post.image = `/uploads/posts/${req.file.filename}`;
    }

    const updatedPost = await post.save();
  await updatedPost.populate('author', 'avatar');
  await updatedPost.populate('tags', 'name slug');

    res.json({
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete post
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user is author or admin
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    // Delete image if exists
    if (post.image) {
      const fs = require('fs');
      const path = require('path');
      const imagePath = path.join(__dirname, '..', post.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Post.findByIdAndDelete(id);

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get posts by current user
const getMyPosts = async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id })
      .populate('author', 'avatar')
      .populate('tags', 'name slug')
      .sort({ createdAt: -1 });

    res.json({
      message: 'Posts retrieved successfully',
      count: posts.length,
      posts
    });
  } catch (error) {
    console.error('Get my posts error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getMyPosts
};

