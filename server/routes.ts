import express from 'express';
import * as authController from './controllers/authController.ts';
import * as projectController from './controllers/projectController.ts';
import * as taskController from './controllers/taskController.ts';
import * as dashboardController from './controllers/dashboardController.ts';
import { authenticateToken, authorizeRole } from './middleware/auth.ts';
import { UserRole } from './models/User.ts';

const router = express.Router();

// Auth
router.post('/auth/signup', authController.signup);
router.post('/auth/login', authController.login);
router.post('/auth/forgot-password', authController.forgotPassword);
router.post('/auth/reset-password/:token', authController.resetPassword);
router.get('/auth/me', authenticateToken, authController.getMe);
router.put('/auth/profile', authenticateToken, authController.updateProfile);

// Dashboard
router.get('/dashboard/stats', authenticateToken, dashboardController.getDashboardStats);

// Projects
router.post('/projects', authenticateToken, authorizeRole([UserRole.ADMIN]), projectController.createProject);
router.get('/projects', authenticateToken, projectController.getProjects);
router.get('/projects/:id', authenticateToken, projectController.getProjectDetails);
router.put('/projects/:id', authenticateToken, projectController.updateProject);
router.delete('/projects/:id', authenticateToken, projectController.deleteProject);

// Tasks
router.post('/tasks', authenticateToken, taskController.createTask);
router.get('/tasks', authenticateToken, taskController.getTasks);
router.get('/tasks/:id', authenticateToken, taskController.getTaskDetails);
router.put('/tasks/:id', authenticateToken, taskController.updateTask);
router.delete('/tasks/:id', authenticateToken, taskController.deleteTask);
router.post('/tasks/:id/comments', authenticateToken, taskController.addComment);

// Users
router.get('/users', authenticateToken, dashboardController.getAllUsers);

export default router;
