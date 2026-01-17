import { Request, Response, NextFunction } from 'express';
import { constantsService } from '../services/constants.service';
import { logger } from '../utils/logger';

export class ConstantsController {
  async getFaculties(req: Request, res: Response, next: NextFunction) {
    try {
      const faculties = constantsService.getFaculties();
      logger.info('Fetched UPM faculties');
      
      res.json({
        success: true,
        data: faculties,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInterests(req: Request, res: Response, next: NextFunction) {
    try {
      const interests = constantsService.getInterests();
      logger.info('Fetched interests');
      
      res.json({
        success: true,
        data: interests,
      });
    } catch (error) {
      next(error);
    }
  }

  async getChallenges(req: Request, res: Response, next: NextFunction) {
    try {
      const challenges = constantsService.getChallenges();
      logger.info('Fetched challenges');
      
      res.json({
        success: true,
        data: challenges,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSuggestedPrompts(req: Request, res: Response, next: NextFunction) {
    try {
      const prompts = constantsService.getSuggestedPrompts();
      logger.info('Fetched suggested prompts');
      
      res.json({
        success: true,
        data: prompts,
      });
    } catch (error) {
      next(error);
    }
  }

  async getEmergencyContacts(req: Request, res: Response, next: NextFunction) {
    try {
      const contacts = constantsService.getEmergencyContacts();
      logger.info('Fetched emergency contacts');
      
      res.json({
        success: true,
        data: contacts,
      });
    } catch (error) {
      next(error);
    }
  }

  async getQuickLinks(req: Request, res: Response, next: NextFunction) {
    try {
      const links = constantsService.getQuickLinks();
      logger.info('Fetched quick links');
      
      res.json({
        success: true,
        data: links,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllConstants(req: Request, res: Response, next: NextFunction) {
    try {
      const constants = constantsService.getAllConstants();
      logger.info('Fetched all constants');
      
      res.json({
        success: true,
        data: constants,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const constantsController = new ConstantsController();
