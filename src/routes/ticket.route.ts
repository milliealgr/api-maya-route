import { Router } from "express";
import { sellTicket, changeTicketSeat } from "../controllers/ticket.controller.js";
import { checkInLuggage } from "../controllers/luggage.controller.js";

const router = Router();

router.post("/tickets", sellTicket);
router.patch("/tickets/:id/change-seat", changeTicketSeat);
router.post("/tickets/:id/luggage", checkInLuggage);

export default router;
