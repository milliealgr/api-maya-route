create database if not exists mayaroute_db;
use mayaroute_db;

create table terminal (
    id int auto_increment primary key,
    name varchar(255) not null unique
);

create table route (
    id int auto_increment primary key,
    name varchar(255) not null
);

create table route_stops (
    id int auto_increment primary key,
    idRoute int not null,
    idTerminal int not null,
    stopNumber int not null check (stopNumber > 0),
    distance decimal(10, 2) not null check (distance >= 0),
    arrivalMinutes int not null check (arrivalMinutes >= 0),
    departureMinutes int not null,

    check (departureMinutes >= arrivalMinutes),
    foreign key (idRoute) references route (id),
    foreign key (idTerminal) references terminal (id)
);

create table fare (
    id int auto_increment primary key,
    idRouteStop int not null,
    service varchar(20) not null
        check (service in ('economy', 'firstClass', 'executive')),
    price decimal(10, 2) not null check (price >= 0),

    foreign key (idRouteStop) references route_stops (id)
);

create table trip (
    id int auto_increment primary key,
    idRoute int not null,
    departureTime datetime not null,
    arrivalTime datetime not null,
    service varchar(20) not null
        check (service in ('economy', 'firstClass', 'executive')),
    status varchar(20) not null
        check (status in ('scheduled', 'canceled')),

    check (arrivalTime > departureTime),
    foreign key (idRoute) references route (id)
);

create table trip_stop (
    id int auto_increment primary key,
    idTrip int not null,
    idRouteStop int not null,
    scheduledArrival datetime not null,
    scheduledDeparture datetime not null,
    actualArrival datetime,
    actualDeparture datetime,

    check (scheduledDeparture >= scheduledArrival),
    foreign key (idTrip) references trip (id),
    foreign key (idRouteStop) references route_stops (id)
);

create table bus (
    id int auto_increment primary key,
    seatCount int not null check (seatCount > 0),
    seatLayout varchar(20) not null,
    requiredLicenseType varchar(20) not null,
    status varchar(20) not null
        check (status in ('available', 'maintenance'))
);

create table driver (
    id int auto_increment primary key,
    name varchar(255) not null,
    licenseType varchar(20) not null,
    licenseExpiration date not null
);

create table bus_assignment (
    id int auto_increment primary key,
    idTrip int not null,
    idBus int not null,
    assignedAt datetime not null,
    releasedAt datetime,

    foreign key (idTrip) references trip (id),
    foreign key (idBus) references bus (id)
);

create table driver_assignment (
    id int auto_increment primary key,
    idTrip int not null,
    idDriver int not null,
    role varchar(20) not null check (role in ('primary', 'relief')),
    assignedAt datetime not null,
    releasedAt datetime,

    foreign key (idTrip) references trip (id),
    foreign key (idDriver) references driver (id)
);

create table platform (
    id int auto_increment primary key,
    idTerminal int not null,
    name varchar(255) not null,
    operation varchar(20) not null
        check (operation in ('boarding', 'arrival', 'stopover')),
    capacity int not null check (capacity > 0),

    foreign key (idTerminal) references terminal (id)
);

create table platform_assignment (
    id int auto_increment primary key,
    idTripStop int not null,
    idPlatform int not null,
    scheduledStart datetime not null,
    scheduledEnd datetime not null,
    actualStart datetime,
    actualEnd datetime,
    status varchar(20) not null
        check (status in ('scheduled', 'occupied', 'released', 'canceled')),

    check (scheduledEnd > scheduledStart),
    foreign key (idTripStop) references trip_stop (id),
    foreign key (idPlatform) references platform (id)
);

create table ticket (
    id int auto_increment primary key,
    idTrip int not null,
    idOriginStop int not null,
    idDestinationStop int not null,
    passenger varchar(255) not null,
    seatNumber int not null check (seatNumber > 0),
    discount varchar(20) not null
        check (discount in ('none', 'student', 'inapam', 'minor', 'roundTrip')),
    finalPrice decimal(10, 2) not null check (finalPrice >= 0),
    status varchar(20) not null
        check (status in ('issued', 'confirmed', 'canceled')),
    canceledAt datetime,

    foreign key (idTrip) references trip (id),
    foreign key (idOriginStop) references trip_stop (id),
    foreign key (idDestinationStop) references trip_stop (id)
);

create table ticket_payment (
    id int auto_increment primary key,
    idTicket int not null,
    type varchar(20) not null check (type in ('payment', 'refund')),
    amount decimal(10, 2) not null check (amount >= 0),
    recordedAt datetime not null,

    foreign key (idTicket) references ticket (id)
);

create table ticket_change (
    id int auto_increment primary key,
    idTicket int not null,
    idPreviousOriginStop int not null,
    idPreviousDestinationStop int not null,
    previousSeat int not null,
    changedAt datetime not null,

    foreign key (idTicket) references ticket (id),
    foreign key (idPreviousOriginStop) references trip_stop (id),
    foreign key (idPreviousDestinationStop) references trip_stop (id)
);

create table luggage (
    id int auto_increment primary key,
    idTicket int not null,
    description varchar(255) not null,
    weight decimal(10, 2) not null check (weight > 0),
    status varchar(20) not null
        check (status in ('checkedIn', 'inTransit', 'unloaded', 'delivered', 'returnPending')),
    presentedId int,
    deliveredAt datetime,

    foreign key (idTicket) references ticket (id)
);

create table luggage_history (
    id int auto_increment primary key,
    idLuggage int not null,
    previousStatus varchar(20) not null,
    newStatus varchar(20) not null,
    changedAt datetime not null,

    foreign key (idLuggage) references luggage (id)
);