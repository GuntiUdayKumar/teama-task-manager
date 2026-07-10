import { Response } from 'express';
import { Project, Task, User } from '../models/index.ts';
import { AuthRequest } from '../middleware/auth.ts';
import { UserRole } from '../models/User.ts';
import { Op } from 'sequelize';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        let projectsCount, tasksCount, completedTasksCount, pendingTasksCount, overdueTasksCount;

        if (req.user!.role === UserRole.ADMIN) {
            projectsCount = await Project.count();
            tasksCount = await Task.count();
            completedTasksCount = await Task.count({ where: { status: 'completed' } });
            pendingTasksCount = await Task.count({ where: { status: { [Op.ne]: 'completed' } } });
            overdueTasksCount = await Task.count({ 
                where: { 
                    status: { [Op.ne]: 'completed' },
                    dueDate: { [Op.lt]: new Date() }
                } 
            });
        } else {
            // For members, only their involved projects (owner, member, or assignee)
            // Use the same consistent logic as projectController
            const ownedProjects = await Project.findAll({ where: { ownerId: req.user!.id }, attributes: ['id'] });
            
            // Note: ProjectMember model needs to be imported or use associations
            // Since we already have associations, we can use them or import ProjectMember
            // Let's import ProjectMember to be safe or use simple includes
            const memberProjectsResult = await User.findByPk(req.user!.id, {
                include: [{ model: Project, as: 'Projects', attributes: ['id'] }]
            });
            const memberProjectIds = memberProjectsResult?.Projects?.map((p: any) => p.id) || [];

            const taskProjectsResult = await Task.findAll({ where: { assigneeId: req.user!.id }, attributes: ['projectId'] });
            const taskProjectIds = taskProjectsResult.map((t: any) => t.projectId).filter(id => id !== null);

            const projectIds = Array.from(new Set([
                ...ownedProjects.map(p => p.id),
                ...memberProjectIds,
                ...taskProjectIds
            ]));
            
            projectsCount = projectIds.length;
            tasksCount = await Task.count({ where: { assigneeId: req.user!.id } });
            completedTasksCount = await Task.count({ where: { assigneeId: req.user!.id, status: 'completed' } });
            pendingTasksCount = await Task.count({ where: { assigneeId: req.user!.id, status: { [Op.ne]: 'completed' } } });
            overdueTasksCount = await Task.count({ 
                where: { 
                    assigneeId: req.user!.id,
                    status: { [Op.ne]: 'completed' },
                    dueDate: { [Op.lt]: new Date() }
                } 
            });
        }

        res.json({
            projectsCount,
            tasksCount,
            completedTasksCount,
            pendingTasksCount,
            overdueTasksCount
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'email', 'role']
        });
        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
