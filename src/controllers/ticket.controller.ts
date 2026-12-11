import { Request, Response } from "express";
import { ticketRepository } from "../repositories/TicketRepository.js";
import { positiveId } from "../routes/apiError.js";

export const sellTicket = async (req: Request, res: Response) => {
    const { idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount = "none", finalPrice } = req.body ?? {};
    if (![idTrip, idOriginStop, idDestinationStop, seatNumber].every(positiveId)) {
        return res.status(400).json({ message: "Provide a trip, both trip stops and a positive seat number" });
    }
    if (typeof passenger !== "string" || !passenger.trim() || passenger.trim().length > 255) {
        return res.status(400).json({ message: "Provide a passenger name of up to 255 characters" });
    }
    if (!["none", "student", "inapam", "minor", "roundTrip"].includes(discount) ||
        !["string", "number"].includes(typeof finalPrice) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(finalPrice))) {
        return res.status(400).json({ message: "Provide a valid discount and final price" });
    }

    const data = await ticketRepository.sell({
        idTrip, idOriginStop, idDestinationStop, passenger: passenger.trim(), seatNumber, discount,
        finalPrice: String(finalPrice)
    });
    return res.status(201).json({ message: "Ticket sold", status: 201, data });
};

export const changeTicketSeat = async (req: Request, res: Response) => {
    const { seatNumber, idOriginStop, idDestinationStop } = req.body ?? {};
    const changes = Object.fromEntries(Object.entries({ seatNumber, idOriginStop, idDestinationStop })
        .filter(([, value]) => value !== undefined));
    if (!Object.keys(changes).length || !Object.values(changes).every(positiveId)) {
        return res.status(400).json({ message: "Provide a valid seat number or trip stop to change" });
    }
    const data = await ticketRepository.change(Number(req.params.id), changes);
    return res.json({ message: "Ticket updated", status: 200, data });
};
