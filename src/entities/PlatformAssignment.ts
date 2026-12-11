import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Platform } from "./Platform.js";
import { TripStop } from "./TripStop.js";

@Entity("platform_assignment")
export class PlatformAssignment {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idTripStop!: number;

    @Column({ type: "int" })
    idPlatform!: number;

    @Column({ type: "datetime" })
    scheduledStart!: Date;

    @Column({ type: "datetime" })
    scheduledEnd!: Date;

    @Column({ type: "datetime", nullable: true })
    actualStart!: Date | null;

    @Column({ type: "datetime", nullable: true })
    actualEnd!: Date | null;

    @Column({ type: "varchar", length: 20 })
    status!: "scheduled" | "occupied" | "released" | "canceled";

    @ManyToOne(() => TripStop, (row) => row.platformAssignments, { nullable: false })
    @JoinColumn({ name: "idTripStop" })
    tripStop!: Relation<TripStop>;

    @ManyToOne(() => Platform, (row) => row.assignments, { nullable: false })
    @JoinColumn({ name: "idPlatform" })
    platform!: Relation<Platform>;
}
