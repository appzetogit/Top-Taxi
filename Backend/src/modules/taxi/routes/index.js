import { Router } from 'express';
import { chatModuleRouter } from '../chat/routes/index.js';
import { adminModuleRouter } from '../admin/routes/index.js';
import { driverModuleRouter } from '../driver/routes/index.js';
import { supportModuleRouter } from '../support/routes/index.js';
import { userModuleRouter } from '../user/routes/index.js';
import { commonRouter } from '../common/routes/commonRoutes.js';
import { rideShareRouter } from '../user/routes/rideShareRoutes.js';

export const taxiRouter = Router();

// First, so no module-wide auth in the routers below can shadow the public
// share-tracking endpoints.
taxiRouter.use(rideShareRouter);

// Bus service is not offered: every bus URL (admin, user, driver, owner) is closed.
taxiRouter.use((req, res, next) =>
  /\/(bus|buses|bus-services|bus-bookings)(\/|$)/i.test(req.path)
    ? res.status(404).json({ success: false, message: 'Bus service is not available' })
    : next(),
);

taxiRouter.use(chatModuleRouter);
taxiRouter.use(adminModuleRouter);
taxiRouter.use(userModuleRouter);
taxiRouter.use(driverModuleRouter);
taxiRouter.use(supportModuleRouter);
taxiRouter.use(commonRouter);
