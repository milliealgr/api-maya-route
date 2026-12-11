import type { ErrorRequestHandler } from "express";
import { QueryFailedError } from "typeorm";

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export function positiveId(value: unknown): value is number {
    return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export const apiError: ErrorRequestHandler = (error, req, res, next) => {
    if (error instanceof ApiError) {
        res.status(error.status).json({ message: error.message });
    } else if (error instanceof QueryFailedError && error.driverError.sqlState === "45000") {
        res.status(409).json({ message: error.driverError.sqlMessage });
    } else if (error instanceof QueryFailedError && error.driverError.code === "ER_NO_REFERENCED_ROW_2") {
        res.status(404).json({ message: "Referenced record not found" });
    } else {
        next(error);
    }
};
