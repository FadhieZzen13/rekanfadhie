import { Router } from 'express';
import { MentorController } from '../controllers/mentor.controller';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';
import { validate } from '../utils/validation';
import { updateMentorProfileSchema } from '../utils/validation';

const router = Router();
const mentorController = new MentorController();

/**
 * @swagger
 * tags:
 *   name: Mentors
 *   description: Mentor management
 */

router.get('/', mentorController.getMentors);
router.get('/:id', mentorController.getMentorById);
router.put('/profile', authMiddleware, roleMiddleware('MENTOR'), validate(updateMentorProfileSchema), mentorController.updateMentorProfile);
router.put('/availability', authMiddleware, roleMiddleware('MENTOR'), mentorController.updateAvailability);
router.post('/verify', authMiddleware, roleMiddleware('ADMIN'), mentorController.verifyMentor);

export default router;
