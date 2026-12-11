import "reflect-metadata";
import { DataSource } from "typeorm";

import { Terminal } from "../entities/Terminal.js";
import { Route } from "../entities/Route.js";
import { RouteStop } from "../entities/RouteStop.js";
import { Fare } from "../entities/Fare.js";
import { Trip } from "../entities/Trip.js";
import { TripStop } from "../entities/TripStop.js";
import { Bus } from "../entities/Bus.js";
import { Driver } from "../entities/Driver.js";
import { BusAssignment } from "../entities/BusAssignment.js";
import { DriverAssignment } from "../entities/DriverAssignment.js";
import { Platform } from "../entities/Platform.js";
import { PlatformAssignment } from "../entities/PlatformAssignment.js";
import { Ticket } from "../entities/Ticket.js";
import { TicketPayment } from "../entities/TicketPayment.js";
import { TicketChange } from "../entities/TicketChange.js";
import { Luggage } from "../entities/Luggage.js";
import { LuggageHistory } from "../entities/LuggageHistory.js";

export const AppDataSource = new DataSource({
    type: "mysql",
    host: "127.0.0.1",
    port: 3316,
    username: "root",
    password: "secret",
    database: "mayaroute_db",
    synchronize: false,
    entities: [
        Terminal,
        Route,
        RouteStop,
        Fare,
        Trip,
        TripStop,
        Bus,
        Driver,
        BusAssignment,
        DriverAssignment,
        Platform,
        PlatformAssignment,
        Ticket,
        TicketPayment,
        TicketChange,
        Luggage,
        LuggageHistory,
    ],
});
