import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Bus } from "./Bus.js";
import { Trip } from "./Trip.js";

@Entity("bus_assignment")
export class BusAssignment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTrip!: number;

    @Column({ type: "int" })
    idBus!: number;

    @Column({ type: "datetime" })
    assignedAt!: Date;

    @Column({ type: "datetime", nullable: true })
    releasedAt!: Date | null;

    @ManyToOne(() => Trip, (row) => row.busAssignments, { nullable: false })
    @JoinColumn({ name: "idTrip" })
    trip!: Relation<Trip>;

    @ManyToOne(() => Bus, (row) => row.assignments, { nullable: false })
    @JoinColumn({ name: "idBus" })
    bus!: Relation<Bus>;
}
