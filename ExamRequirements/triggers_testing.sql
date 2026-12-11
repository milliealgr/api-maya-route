use mayaroute_db;

-- test 1 - prepare a scheduled trip using the seed data
    start transaction;

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-10 08:00', '2027-01-10 10:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 1, '2027-01-10 08:00', '2027-01-10 08:00');
    set @origin = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-10 10:00', '2027-01-10 10:00');
    set @destination = last_insert_id();

    insert into ticket (idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount, finalPrice, status)
    values (@trip_id, @origin, @destination, 'Ana', 5, 'none', 1600, 'issued');
    set @ticket_id = last_insert_id();

    insert into luggage (idTicket, description, weight, status)
    values (@ticket_id, 'blue suitcase', 8, 'checkedIn');

    insert into driver_assignment (idTrip, idDriver, role, assignedAt)
    values (@trip_id, 1, 'primary', now());

    insert into bus_assignment (idTrip, idBus, assignedAt)
    values (@trip_id, 1, now());

    insert into platform_assignment (idTripStop, idPlatform, scheduledStart, scheduledEnd, status)
    values (@origin, 1, '2027-01-10 07:45', '2027-01-10 08:00', 'scheduled');

    -- cancel the trip
    update trip set status = 'canceled' where id = @trip_id;

    -- check the result
    select 
        t.status as ticketStatus, 
        t.canceledAt, 
        d.releasedAt as driverReleasedAt,
        b.releasedAt as busReleasedAt, 
        p.status as platformStatus, 
        l.status as luggageStatus
    from ticket t
    join luggage l 
        on l.idTicket = t.id
    join driver_assignment d 
        on d.idTrip = t.idTrip
    join bus_assignment b 
        on b.idTrip = t.idTrip
    join platform_assignment p 
        on p.idTripStop = t.idOriginStop
    where t.id = @ticket_id;

    rollback;

-- test 2 - seat availability by route segment
    start transaction;

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-11 08:00', '2027-01-11 12:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 1, '2027-01-11 08:00', '2027-01-11 08:00');
    set @mid = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-11 10:00', '2027-01-11 10:10');
    set @vall = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 3, '2027-01-11 12:00', '2027-01-11 12:00');
    set @cun = last_insert_id();

    -- allowed since seat 5 is available again at Vall.
    insert into ticket (idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount, finalPrice, status)
    values (@trip_id, @mid, @vall, 'Passenger 1', 5, 'none', 1600, 'issued');
    set @ticket_id = last_insert_id();

    insert into ticket (idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount, finalPrice, status)
    values (@trip_id, @vall, @cun, 'Passenger 2', 5, 'none', 1500, 'confirmed');

    -- allowed ticket
    update ticket set status = 'confirmed' where id = @ticket_id;

    -- occupied seat
    insert into ticket (idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount, finalPrice, status)
    values (@trip_id, @mid, @cun, 'Passenger 3', 5, 'none', 3100, 'issued');

    update ticket set idDestinationStop = @cun where id = @ticket_id;

    -- confirmed seats
    select passenger, seatNumber, idOriginStop, idDestinationStop, status
    from ticket 
    where idTrip = @trip_id 
    order by id;

    rollback;