import { Response } from 'express';
import { Task, Project, User, Comment } from '../models/index.ts';
import { AuthRequest } from '../middleware/auth.ts';
import { UserRole } from '../models/User.ts';

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, priority, dueDate, projectId, assigneeId } = req.body;
    
    // Auth check: Admin or Project Owner
    const project = await Project.findByPk(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    if (req.user!.role !== UserRole.ADMIN && project.ownerId !== req.user!.id) {
        return res.status(403).json({ message: 'Unauthorized to create tasks in this project' });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId,
      assigneeId,
    });

    res.status(201).json(task);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getTasks = async (req: AuthRequest, res: Response) => {
    try {
        const { projectId } = req.query;
        let where: any = {};
        if (projectId) where.projectId = projectId;
        
        // If not admin, only show tasks user is assigned to or in their projects
        // For simplicity, we just filter by projectId if provided, otherwise filter by assignee for members
        if (req.user!.role !== UserRole.ADMIN && !projectId) {
            where.assigneeId = req.user!.id;
        }

        const tasks = await Task.findAll({
            where,
            include: [
                { model: Project, as: 'Project', attributes: ['name'] },
                { model: User, as: 'Assignee', attributes: ['username', 'email'] }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getTaskDetails = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const task = await Task.findByPk(id, {
            include: [
                { model: Project, as: 'Project' },
                { model: User, as: 'Assignee', attributes: ['username', 'email'] },
                { 
                    model: Comment, 
                    as: 'Comments', 
                    include: [{ model: User, as: 'User', attributes: ['username'] }] 
                }
            ]
        });
        if (!task) return res.status(404).json({ message: 'Task not found' });
        res.json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, status, priority, dueDate, assigneeId } = req.body;
        const task = await Task.findByPk(id, { include: [{ model: Project, as: 'Project' }] });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const isOwner = (task as any).Project.ownerId === req.user!.id;
        const isAdmin = req.user!.role === UserRole.ADMIN;
        const isAssignee = task.assigneeId === req.user!.id;

        if (!isAdmin && !isOwner && !isAssignee) {
            return res.status(403).json({ message: 'Unauthorized to update this task' });
        }

        // Members can ONLY update status
        if (!isAdmin && !isOwner && isAssignee) {
            await task.update({ status });
        } else {
            await task.update({ title, description, status, priority, dueDate, assigneeId });
        }

        res.json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const task = await Task.findByPk(id, { include: [{ model: Project, as: 'Project' }] });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        const isOwner = (task as any).Project.ownerId === req.user!.id;
        const isAdmin = req.user!.role === UserRole.ADMIN;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({ message: 'Unauthorized to delete this task' });
        }

        // Delete any comments belonging to this task to prevent foreign key issues
        await Comment.destroy({ where: { taskId: id } });

        await task.destroy();
        res.json({ message: 'Task deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const addComment = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const comment = await Comment.create({
            content,
            taskId: Number(id),
            userId: req.user!.id
        });
        const fullComment = await Comment.findByPk(comment.id, {
            include: [{ model: User, as: 'User', attributes: ['username'] }]
        });
        res.status(201).json(fullComment);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
