import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { openDatabase } from './config/database.js';
import { env as defaultConfig } from './config/env.js';
import { createAuthController } from './controllers/authController.js';
import { createChatController } from './controllers/chatController.js';
import { createHousingController } from './controllers/housingController.js';
import { createMatchingController } from './controllers/matchingController.js';
import { createModerationController } from './controllers/moderationController.js';
import { createNotificationController } from './controllers/notificationController.js';
import { createOwnerController } from './controllers/ownerController.js';
import { createProfileController } from './controllers/profileController.js';
import { createVerificationController } from './controllers/verificationController.js';
import { createAuthMiddleware } from './middlewares/auth.js';
import { createErrorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { createRateLimiter } from './middlewares/rateLimit.js';
import { requestLogger } from './middlewares/requestLogger.js';
import { createCorsMiddleware, securityHeaders } from './middlewares/security.js';
import { initializeSchema } from './models/schema.js';
import { seedDemoData } from './models/seed.js';
import { createAdminRepository } from './repositories/adminRepository.js';
import { createChatRepository } from './repositories/chatRepository.js';
import { createHousingRepository } from './repositories/housingRepository.js';
import { createMatchingRepository } from './repositories/matchingRepository.js';
import { createNotificationRepository } from './repositories/notificationRepository.js';
import { createOtpRepository } from './repositories/otpRepository.js';
import { createUserRepository } from './repositories/userRepository.js';
import { createVerificationRepository } from './repositories/verificationRepository.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createChatRouter } from './routes/chatRoutes.js';
import { createClassmatesRouter } from './routes/classmatesRoutes.js';
import { createHousingRouter } from './routes/housingRoutes.js';
import { createMatchingRouter } from './routes/matchingRoutes.js';
import { createNotificationRouter } from './routes/notificationRoutes.js';
import { createOwnerRouter } from './routes/ownerRoutes.js';
import { createProfileRouter } from './routes/profileRoutes.js';
import { createReportRouter } from './routes/reportRoutes.js';
import { createVerificationRouter } from './routes/verificationRoutes.js';
import { createAuthService } from './services/authService.js';
import { createChatService } from './services/chatService.js';
import { createHousingService } from './services/housingService.js';
import { createMatchingService } from './services/matchingService.js';
import { createModerationService } from './services/moderationService.js';
import { createNotificationService } from './services/notificationService.js';
import { createProfileService } from './services/profileService.js';
import { createVerificationService } from './services/verificationService.js';
import { sendSuccess } from './utils/response.js';

export function createApp(customConfig = {}) {
  const config = { ...defaultConfig, ...customConfig };
  const db = openDatabase(config.databasePath);
  initializeSchema(db);
  if (config.seedDemoData) {
    seedDemoData(db, config);
  }

  // Repositories
  const userRepo = createUserRepository(db);
  const otpRepo = createOtpRepository(db);
  const verificationRepo = createVerificationRepository(db);
  const matchingRepo = createMatchingRepository(db);
  const housingRepo = createHousingRepository(db);
  const chatRepo = createChatRepository(db);
  const adminRepo = createAdminRepository(db);
  const notificationRepo = createNotificationRepository(db);

  // Services
  const authService = createAuthService({ config, userRepo, otpRepo });
  const verificationService = createVerificationService({
    db,
    config,
    userRepo,
    otpRepo,
    verificationRepo,
    adminRepo,
    notificationRepo,
  });
  const profileService = createProfileService({ userRepo });
  const matchingService = createMatchingService({ userRepo, matchingRepo, notificationRepo });
  const housingService = createHousingService({
    db,
    housingRepo,
    chatRepo,
    adminRepo,
    notificationRepo,
  });
  const chatService = createChatService({ userRepo, chatRepo });
  const notificationService = createNotificationService({ notificationRepo });
  const moderationService = createModerationService({
    db,
    config,
    userRepo,
    housingRepo,
    chatRepo,
    verificationRepo,
    adminRepo,
    notificationRepo,
  });

  // Controllers
  const authController = createAuthController({ authService });
  const verificationController = createVerificationController({ verificationService });
  const profileController = createProfileController({ profileService });
  const matchingController = createMatchingController({ matchingService });
  const housingController = createHousingController({ housingService });
  const ownerController = createOwnerController({ housingService });
  const chatController = createChatController({ chatService });
  const notificationController = createNotificationController({ notificationService });
  const moderationController = createModerationController({ moderationService });

  // Middlewares
  const authMiddleware = createAuthMiddleware({ config, userRepo });
  const globalRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: config.nodeEnv === 'test' ? 1000 : 180,
  });
  const otpRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    maxRequests: config.nodeEnv === 'test' ? 200 : 20,
  });

  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(createCorsMiddleware(config.corsOrigins));
  app.use(requestLogger);
  app.use('/api', globalRateLimiter);
  app.use(express.json({ limit: '8mb' }));

  const startedAtMs = Date.now();
  app.get('/api/v1/health', (_req, res) => {
    db.prepare('SELECT 1 AS ok').get();
    return sendSuccess(res, {
      status: 'ok',
      db: 'connected',
      uptimeSec: Math.floor((Date.now() - startedAtMs) / 1000),
    });
  });

  app.use('/api/v1/auth', createAuthRouter({ authController, authMiddleware, otpRateLimiter }));
  app.use(
    '/api/v1/verification',
    createVerificationRouter({ verificationController, authMiddleware, otpRateLimiter })
  );
  app.use('/api/v1/profile', createProfileRouter({ profileController, authMiddleware }));
  app.use('/api/v1/matches', createMatchingRouter({ matchingController, authMiddleware }));
  app.use('/api/v1/classmates', createClassmatesRouter({ matchingController, authMiddleware }));
  app.use('/api/v1/housing', createHousingRouter({ housingController, authMiddleware }));
  app.use('/api/v1/owner', createOwnerRouter({ ownerController, authMiddleware }));
  app.use('/api/v1/conversations', createChatRouter({ chatController, authMiddleware }));
  app.use('/api/v1/notifications', createNotificationRouter({ notificationController, authMiddleware }));
  app.use('/api/v1/reports', createReportRouter({ moderationController, authMiddleware }));
  app.use('/api/v1/admin', createAdminRouter({ moderationController, authMiddleware }));

  if (config.serveStatic) {
    const distDir = path.join(config.projectRoot, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) return next();
        return res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.use(notFoundHandler);
  app.use(createErrorHandler(config.isProd));

  return { app, db, config };
}
