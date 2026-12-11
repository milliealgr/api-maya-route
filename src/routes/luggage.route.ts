import { Router } from "express";
import { updateLuggageStatus } from "../controllers/luggage.controller.js";

const router = Router();

router.patch("/luggage/:id/status", updateLuggageStatus);

export default router;
