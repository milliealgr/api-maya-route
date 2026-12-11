import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { BusAssignment } from "./BusAssignment.js";
import { DriverAssignment } from "./DriverAssignment.js";
import { Route } from "./Route.js";
import { Ticket } from "./Ticket.js";
import { TripStop } from "./TripStop.js";

@Entity("trip")
export class Trip {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idRoute!: number;

    @Column({ type: "datetime" })
    departureTime!: Date;

    @Column({ type: "datetime" })
    arrivalTime!: Date;

    @Column({ type: "varchar", length: 20 })
    service!: "economy" | "firstClass" | "executive";

    @Column({ type: "varchar", length: 20 })
    status!: "scheduled" | "canceled";

    @ManyToOne(() => Route, (row) => row.trips, { nullable: false })
    @JoinColumn({ name: "idRoute" })
    route!: Relation<Route>;

    @OneToMany(() => TripStop, (row) => row.trip)
    stops!: Relation<TripStop[]>;

    @OneToMany(() => BusAssignment, (row) => row.trip)
    busAssignments!: Relation<BusAssignment[]>;

    @OneToMany(() => DriverAssignment, (row) => row.trip)
    driverAssignments!: Relation<DriverAssignment[]>;

    @OneToMany(() => Ticket, (row) => row.trip)
    tickets!: Relation<Ticket[]>;
}
