import { Request, Response } from "express";
import { luggageRepository } from "../repositories/LuggageRepository.js";
import { positiveId } from "../routes/apiError.js";

export const checkInLuggage = async (req: Request, res: Response) => {
    const { description, weight } = req.body ?? {};
    if (typeof description !== "string" || !description.trim() || description.trim().length > 255 ||
        !["string", "number"].includes(typeof weight) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(weight)) || Number(weight) <= 0) {
        return res.status(400).json({ message: "Provide a luggage description and a positive weight" });
    }
    const data = await luggageRepository.checkIn(Number(req.params.id), description.trim(), String(weight));
    return res.status(201).json({ message: "Luggage checked in", status: 201, data });
};

export const updateLuggageStatus = async (req: Request, res: Response) => {
    const { status, presentedId, deliveredAt } = req.body ?? {};
    if (!["checkedIn", "inTransit", "unloaded", "delivered", "returnPending"].includes(status)) {
        return res.status(400).json({ message: "Provide a valid luggage status" });
    }
    if (presentedId != null && !positiveId(presentedId)) {
        return res.status(400).json({ message: "Provide a valid presented ID" });
    }
    if (deliveredAt != null && (typeof deliveredAt !== "string" || Number.isNaN(Date.parse(deliveredAt)))) {
        return res.status(400).json({ message: "Provide a valid delivery time" });
    }
    const data = await luggageRepository.updateStatus(Number(req.params.id), status, presentedId,
        deliveredAt ? new Date(deliveredAt) : undefined);
    return res.json({ message: "Luggage status updated", status: 200, data });
};
