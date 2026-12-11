import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { RouteStop } from "./RouteStop.js";
import { Trip } from "./Trip.js";

@Entity("route")
export class Route {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "varchar", length: 255 })
    name!: string;

    @OneToMany(() => RouteStop, (row) => row.route)
    stops!: Relation<RouteStop[]>;

    @OneToMany(() => Trip, (row) => row.route)
    trips!: Relation<Trip[]>;
}
