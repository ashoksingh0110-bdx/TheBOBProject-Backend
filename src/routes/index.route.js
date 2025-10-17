import { Router } from "express";

import healthcheckRouter from './healthcheck.route.js';
import authRouter from './auth.route.js';
import userRouter from './user.route.js';
import industryRouter from './industry.route.js';
import categoryRouter from './category.route.js';

const router = Router();

router.use("/healthcheck", healthcheckRouter);
router.use("/", authRouter);
router.use("/users", userRouter);
router.use("/industries", industryRouter);
router.use("/categories", categoryRouter);

export default router;
