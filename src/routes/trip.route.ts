import { Router } from "express";
import { scheduleTrip, cancelTrip, assignDriver, assignPlatform } from "../controllers/trip.controller.js";

const router = Router();

router.post("/trips", scheduleTrip);
router.patch("/trips/:id/cancel", cancelTrip);
router.post("/trips/:id/assign-driver", assignDriver);
router.post("/trips/:id/assign-platform", assignPlatform);

export default router;
