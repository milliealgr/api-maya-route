import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, type Relation } from "typeorm";
import { Fare } from "./Fare.js";
import { Route } from "./Route.js";
import { Terminal } from "./Terminal.js";
import { TripStop } from "./TripStop.js";

@Entity("route_stops")
export class RouteStop {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ type: "int" })
    idRoute!: number;

    @Column({ type: "int" })
    idTerminal!: number;

    @Column({ type: "int" })
    stopNumber!: number;

    @Column({ type: "decimal", precision: 10, scale: 2 })
    distance!: string;

    @Column({ type: "int" })
    arrivalMinutes!: number;

    @Column({ type: "int" })
    departureMinutes!: number;

    @ManyToOne(() => Route, (row) => row.stops, { nullable: false })
    @JoinColumn({ name: "idRoute" })
    route!: Relation<Route>;

    @ManyToOne(() => Terminal, (row) => row.routeStops, { nullable: false })
    @JoinColumn({ name: "idTerminal" })
    terminal!: Relation<Terminal>;

    @OneToMany(() => Fare, (row) => row.routeStop)
    fares!: Relation<Fare[]>;

    @OneToMany(() => TripStop, (row) => row.routeStop)
    tripStops!: Relation<TripStop[]>;
}
