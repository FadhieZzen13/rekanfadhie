import { Router } from 'express';
import { SettingsController } from '../controllers/settings.controller';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
const settingsController = new SettingsController();

// All settings routes require authentication
router.use(authMiddleware);

// Account settings
router.get('/account', settingsController.getAccountSettings);
router.put('/account', settingsController.updateAccountSettings);

// Password management
router.put('/password', settingsController.changePassword);

// Privacy settings
router.put('/privacy', settingsController.updatePrivacySettings);

// Email preferences
router.put('/email-preferences', settingsController.updateEmailPreferences);

// Account deletion (GDPR compliant)
router.delete('/account', settingsController.deleteAccount);

// Data export (GDPR right to data portability)
router.get('/export', settingsController.exportUserData);

export default router;
