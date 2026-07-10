import { Response } from 'express';
import { Op } from 'sequelize';
import { Project, User, ProjectMember, Task, Comment } from '../models/index.ts';
import { AuthRequest } from '../middleware/auth.ts';
import { UserRole } from '../models/User.ts';

export const createProject = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, status, memberIds, priority, deadline } = req.body;
    
    // Robust parsing of memberIds
    const cleanMemberIds = Array.isArray(memberIds)
      ? memberIds.map((id: any) => Number(id)).filter((id: number) => !isNaN(id))
      : [];

    const ownerId = Number(req.user!.id);

    // Robust parsing of deadline to prevent "Invalid Date" database errors
    const parsedDeadline = deadline && !isNaN(Date.parse(deadline)) ? new Date(deadline) : null;

    const project = await Project.create({
      name,
      description: description || null,
      status: status || 'active',
      ownerId,
      priority: priority || 'medium',
      deadline: parsedDeadline,
    });

    // Add unique contributors (owner + members)
    const uniqueMemberIds = Array.from(new Set([...cleanMemberIds, ownerId]));
    await Promise.all(
      uniqueMemberIds.map((userId) =>
        ProjectMember.create({ projectId: project.id, userId })
      )
    );

    res.status(201).json(project);
  } catch (error: any) {
    console.error('Error in createProject controller:', error);
    res.status(500).json({ message: error.message || 'Failed to launch project' });
  }
};

export const getProjects = async (req: AuthRequest, res: Response) => {
  try {
    const projects = await Project.findAll({
      include: [
        { model: User, as: 'Members', attributes: ['id', 'username', 'email'], through: { attributes: [] } },
        { model: User, as: 'Owner', attributes: ['id', 'username'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(projects);
  } catch (error: any) {
    console.error('getProjects error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getProjectDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const project = await Project.findByPk(id, {
      include: [
        { model: User, as: 'Members', attributes: ['id', 'username', 'email'], through: { attributes: [] } },
        { model: Task, as: 'Tasks', include: [{ model: User, as: 'Assignee', attributes: ['username', 'email'] }] }
      ]
    });

    if (!project) return res.status(404).json({ message: 'Project not found' });

    res.json(project);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description, status, memberIds, priority, deadline } = req.body;
        const project = await Project.findByPk(id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (req.user!.role !== UserRole.ADMIN && project.ownerId !== req.user!.id) {
            return res.status(403).json({ message: 'Only admin or owner can update project' });
        }

        const parsedDeadline = deadline && !isNaN(Date.parse(deadline)) ? new Date(deadline) : null;
        await project.update({ name, description: description || null, status, priority, deadline: parsedDeadline });

        if (memberIds && Array.isArray(memberIds)) {
            await ProjectMember.destroy({ where: { projectId: id } });
            
            const cleanMemberIds = memberIds.map((mid: any) => Number(mid)).filter((mid: number) => !isNaN(mid));
            const uniqueMemberIds = Array.from(new Set([...cleanMemberIds, Number(project.ownerId)]));
            await Promise.all(
                uniqueMemberIds.map((userId) =>
                    ProjectMember.create({ projectId: project.id, userId })
                )
            );
        }

        res.json(project);
    } catch (error: any) {
        console.error('Error in updateProject controller:', error);
        res.status(500).json({ message: error.message || 'Failed to update project' });
    }
};

export const deleteProject = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const project = await Project.findByPk(id);
        if (!project) return res.status(404).json({ message: 'Project not found' });

        if (req.user!.role !== UserRole.ADMIN && project.ownerId !== req.user!.id) {
            return res.status(403).json({ message: 'Only admin or owner can delete project' });
        }

        // 1. Find all tasks of this project to delete their comments
        const tasks = await Task.findAll({ where: { projectId: id } });
        const taskIds = tasks.map(t => t.id);

        if (taskIds.length > 0) {
            await Comment.destroy({ where: { taskId: taskIds } });
        }

        // 2. Delete all tasks belonging to this project
        await Task.destroy({ where: { projectId: id } });

        // 3. Delete ProjectMember records to remove the association from user profiles
        await ProjectMember.destroy({ where: { projectId: id } });

        // 4. Delete the project itself
        await project.destroy();

        res.json({ message: 'Project and all associated data deleted successfully, updating all member profiles.' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
