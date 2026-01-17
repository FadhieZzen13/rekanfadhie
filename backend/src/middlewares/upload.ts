import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { AppError } from './errorHandler';

// Memory storage (don't save to disk)
const storage = multer.memoryStorage();

// File filter for images
const imageFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed (jpeg, png, gif, webp)', 400) as any);
  }
};

// File filter for documents
const documentFilter = (req:  Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  const allowedMimes = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd. openxmlformats-officedocument.wordprocessingml. document',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only images and documents are allowed', 400) as any);
  }
};

// Avatar upload (max 5MB, images only)
export const uploadAvatar = multer({
  storage,
  limits: { fileSize:  5 * 1024 * 1024 }, // 5MB
  fileFilter: imageFilter,
}).single('avatar');

// Chat attachment upload (max 10MB, images and documents)
export const uploadChatAttachment = multer({
  storage,
  limits: { fileSize:  10 * 1024 * 1024 }, // 10MB
  fileFilter: documentFilter,
}).single('file');

// Multiple file upload
export const uploadMultiple = multer({
  storage,
  limits: { fileSize:  10 * 1024 * 1024 },
  fileFilter: documentFilter,
}).array('files', 5);