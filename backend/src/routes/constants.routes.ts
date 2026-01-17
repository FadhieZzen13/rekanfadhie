import { Router } from 'express';
import { constantsController } from '../controllers/constants.controller';

const router = Router();

/**
 * @swagger
 * /api/constants:
 *   get:
 *     summary: Get all application constants
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: All constants retrieved successfully
 */
router.get('/', constantsController.getAllConstants.bind(constantsController));

/**
 * @swagger
 * /api/constants/faculties:
 *   get:
 *     summary: Get list of UPM faculties
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Faculties retrieved successfully
 */
router.get('/faculties', constantsController.getFaculties.bind(constantsController));

/**
 * @swagger
 * /api/constants/interests:
 *   get:
 *     summary: Get list of student interests
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Interests retrieved successfully
 */
router.get('/interests', constantsController.getInterests.bind(constantsController));

/**
 * @swagger
 * /api/constants/challenges:
 *   get:
 *     summary: Get list of common student challenges
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Challenges retrieved successfully
 */
router.get('/challenges', constantsController.getChallenges.bind(constantsController));

/**
 * @swagger
 * /api/constants/suggested-prompts:
 *   get:
 *     summary: Get list of suggested chatbot prompts
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Suggested prompts retrieved successfully
 */
router.get('/suggested-prompts', constantsController.getSuggestedPrompts.bind(constantsController));

/**
 * @swagger
 * /api/constants/emergency-contacts:
 *   get:
 *     summary: Get list of emergency contacts
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Emergency contacts retrieved successfully
 */
router.get('/emergency-contacts', constantsController.getEmergencyContacts.bind(constantsController));

/**
 * @swagger
 * /api/constants/quick-links:
 *   get:
 *     summary: Get list of quick links
 *     tags: [Constants]
 *     responses:
 *       200:
 *         description: Quick links retrieved successfully
 */
router.get('/quick-links', constantsController.getQuickLinks.bind(constantsController));

export default router;
