import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { RouteStop } from "./RouteStop.js";

@Entity("fare")
export class Fare {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idRouteStop!: number;

    @Column({ type: "varchar", length: 20 })
    service!: "economy" | "firstClass" | "executive";

    @Column({ type: "decimal", precision: 10, scale: 2 })
    price!: string;

    @ManyToOne(() => RouteStop, (row) => row.fares, { nullable: false })
    @JoinColumn({ name: "idRouteStop" })
    routeStop!: Relation<RouteStop>;
}
