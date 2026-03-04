const Task = require('../models/Task');

// @desc    Get all tasks for logged-in user (with filtering, sorting, pagination, search)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
    try {
        const { status, sort, page = 1, limit = 10, search } = req.query;

        // Base filter: only this user's tasks
        const filter = { user: req.user._id };

        // Filter by status
        if (status) filter.status = status;

        // Search by title (partial, case-insensitive)
        if (search) filter.title = { $regex: search, $options: 'i' };

        // Build sort object
        let sortObj = { createdAt: -1 }; // Default: newest first
        if (sort === 'dueDate') sortObj = { dueDate: 1 };
        if (sort === '-dueDate') sortObj = { dueDate: -1 };
        if (sort === 'priority') {
            // Custom priority sort: High > Medium > Low
            sortObj = { priority: -1 };
        }

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const total = await Task.countDocuments(filter);
        const tasks = await Task.find(filter).sort(sortObj).skip(skip).limit(limitNum);

        res.status(200).json({
            success: true,
            count: tasks.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            data: tasks,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, dueDate, status } = req.body;

        // Validate title
        if (!title || title.trim() === '') {
            res.status(400);
            throw new Error('Please provide a task title');
        }

        // Validate dueDate is not in the past
        if (dueDate) {
            const due = new Date(dueDate);
            if (due < new Date()) {
                res.status(400);
                throw new Error('Due date cannot be in the past');
            }
        }

        const task = await Task.create({
            user: req.user._id,
            title,
            description,
            priority,
            dueDate,
            status,
        });

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        next(error);
    }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        let task = await Task.findOne({ _id: req.params.id, user: req.user._id });

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        // Validate dueDate is not in the past (if being updated)
        if (req.body.dueDate) {
            const due = new Date(req.body.dueDate);
            if (due < new Date()) {
                res.status(400);
                throw new Error('Due date cannot be in the past');
            }
        }

        task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        await task.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };
