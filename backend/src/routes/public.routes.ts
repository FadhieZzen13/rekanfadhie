import { Router } from 'express';
import { PublicController } from '../controllers/public.controller';

const router = Router();
const publicController = new PublicController();

/**
 * @swagger
 * tags:
 *   name: Public
 *   description: Public endpoints for landing page
 */

// GET /api/v1/stats/public
router.get('/stats/public', publicController.getPublicStats);

// GET /api/v1/testimonials
router.get('/testimonials', publicController.getTestimonials);

export default router;
