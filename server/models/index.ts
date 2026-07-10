import User from './User.ts';
import Project from './Project.ts';
import Task from './Task.ts';
import { Comment, ProjectMember } from './AssociationModels.ts';

// User <-> Project (Many-to-Many via ProjectMember)
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'userId', as: 'Projects' });
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'projectId', as: 'Members', onDelete: 'CASCADE' });

// Project Owner (One-to-Many)
User.hasMany(Project, { foreignKey: 'ownerId', as: 'OwnedProjects' });
Project.belongsTo(User, { foreignKey: 'ownerId', as: 'Owner' });

// Project <-> Task (One-to-Many)
Project.hasMany(Task, { foreignKey: 'projectId', as: 'Tasks', onDelete: 'CASCADE' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'Project' });

// Task <-> User (One-to-Many, Assignee)
User.hasMany(Task, { foreignKey: 'assigneeId', as: 'AssignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigneeId', as: 'Assignee' });

// Task <-> Comment (One-to-Many)
Task.hasMany(Comment, { foreignKey: 'taskId', as: 'Comments', onDelete: 'CASCADE' });
Comment.belongsTo(Task, { foreignKey: 'taskId', as: 'Task' });

// User <-> Comment (One-to-Many)
User.hasMany(Comment, { foreignKey: 'userId', as: 'Comments' });
Comment.belongsTo(User, { foreignKey: 'userId', as: 'User' });

export { User, Project, Task, Comment, ProjectMember };
