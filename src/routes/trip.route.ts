import { Router } from "express";
import { scheduleTrip } from "../controllers/trip.controller.js";

const router = Router();

router.post("/corridas", scheduleTrip);

export default router;
