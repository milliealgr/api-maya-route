import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Driver } from "./Driver.js";
import { Trip } from "./Trip.js";

@Entity("driver_assignment")
export class DriverAssignment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTrip!: number;

    @Column({ type: "int" })
    idDriver!: number;

    @Column({ type: "varchar", length: 20 })
    role!: "primary" | "relief";

    @Column({ type: "datetime" })
    assignedAt!: Date;

    @Column({ type: "datetime", nullable: true })
    releasedAt!: Date | null;

    @ManyToOne(() => Trip, (row) => row.driverAssignments, { nullable: false })
    @JoinColumn({ name: "idTrip" })
    trip!: Relation<Trip>;

    @ManyToOne(() => Driver, (row) => row.assignments, { nullable: false })
    @JoinColumn({ name: "idDriver" })
    driver!: Relation<Driver>;
}
