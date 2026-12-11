import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { PlatformAssignment } from "./PlatformAssignment.js";
import { RouteStop } from "./RouteStop.js";
import { Ticket } from "./Ticket.js";
import { TicketChange } from "./TicketChange.js";
import { Trip } from "./Trip.js";

@Entity("trip_stop")
export class TripStop {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTrip!: number;

    @Column({ type: "int" })
    idRouteStop!: number;

    @Column({ type: "datetime" })
    scheduledArrival!: Date;

    @Column({ type: "datetime" })
    scheduledDeparture!: Date;

    @Column({ type: "datetime", nullable: true })
    actualArrival!: Date | null;

    @Column({ type: "datetime", nullable: true })
    actualDeparture!: Date | null;

    @ManyToOne(() => Trip, (row) => row.stops, { nullable: false })
    @JoinColumn({ name: "idTrip" })
    trip!: Relation<Trip>;

    @ManyToOne(() => RouteStop, (row) => row.tripStops, { nullable: false })
    @JoinColumn({ name: "idRouteStop" })
    routeStop!: Relation<RouteStop>;

    @OneToMany(() => PlatformAssignment, (row) => row.tripStop)
    platformAssignments!: Relation<PlatformAssignment[]>;

    @OneToMany(() => Ticket, (row) => row.originStop)
    boardingTickets!: Relation<Ticket[]>;

    @OneToMany(() => Ticket, (row) => row.destinationStop)
    arrivingTickets!: Relation<Ticket[]>;

    @OneToMany(() => TicketChange, (row) => row.previousOriginStop)
    previousOriginChanges!: Relation<TicketChange[]>;

    @OneToMany(() => TicketChange, (row) => row.previousDestinationStop)
    previousDestinationChanges!: Relation<TicketChange[]>;
}
