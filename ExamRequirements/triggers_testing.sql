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

-- test 3 - driver assignment
    start transaction;

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 08:00', '2027-01-12 10:00', 'economy', 'scheduled');
    set @morning = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 09:00', '2027-01-12 11:00', 'economy', 'scheduled');
    set @overlap = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 17:59', '2027-01-12 20:00', 'economy', 'scheduled');
    set @early = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 18:00', '2027-01-12 20:00', 'economy', 'scheduled');
    set @evening = last_insert_id();

    -- allowed: driver 1 has exactly eight hours between trips.
    insert into driver_assignment (idTrip, idDriver, role, assignedAt)
    values (@morning, 1, 'primary', now());
    insert into driver_assignment (idTrip, idDriver, role, assignedAt)
    values (@evening, 1, 'primary', now());
    set @evening_assignment = last_insert_id();

    -- run each rejection separately: expired license, overlapping trip, then 7h 59m of rest.
    insert into driver_assignment (idTrip, idDriver, role, assignedAt)
    values (@morning, 4, 'primary', now());
    insert into driver_assignment (idTrip, idDriver, role, assignedAt)
    values (@overlap, 1, 'primary', now());
    update driver_assignment set idTrip = @early where id = @evening_assignment;

    select idTrip, idDriver from driver_assignment where idTrip in (@morning, @overlap, @early, @evening);
    rollback;

-- test 4 - platform 4 at Vall has two spaces
    start transaction;

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 08:00', '2027-01-12 12:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-12 10:00', '2027-01-12 10:10');
    set @stop_1 = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 08:00', '2027-01-12 12:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-12 10:10', '2027-01-12 10:20');
    set @stop_2 = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 08:00', '2027-01-12 12:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-12 10:00', '2027-01-12 10:20');
    set @stop_3 = last_insert_id();

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-12 08:00', '2027-01-12 12:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-12 10:05', '2027-01-12 10:15');
    set @stop_4 = last_insert_id();

    -- allowed: two buses share one space back-to-back; the third uses the second space.
    insert into platform_assignment (idTripStop, idPlatform, scheduledStart, scheduledEnd, status)
    values (@stop_1, 4, '2027-01-12 10:00', '2027-01-12 10:10', 'scheduled');
    set @first_assignment = last_insert_id();
    insert into platform_assignment (idTripStop, idPlatform, scheduledStart, scheduledEnd, status)
    values (@stop_2, 4, '2027-01-12 10:10', '2027-01-12 10:20', 'scheduled');
    insert into platform_assignment (idTripStop, idPlatform, scheduledStart, scheduledEnd, status)
    values (@stop_3, 4, '2027-01-12 10:00', '2027-01-12 10:20', 'scheduled');

    -- rejected: a third simultaneous bus. Run this insert and the following update separately.
    insert into platform_assignment (idTripStop, idPlatform, scheduledStart, scheduledEnd, status)
    values (@stop_4, 4, '2027-01-12 10:05', '2027-01-12 10:15', 'scheduled');
    update platform_assignment set scheduledEnd = '2027-01-12 10:11' where id = @first_assignment;

    select idTripStop, scheduledStart, scheduledEnd from platform_assignment
    where idTripStop in (@stop_1, @stop_2, @stop_3, @stop_4) order by id;
    rollback;

-- test 5 - luggage delivery and status history
    start transaction;

    insert into trip (idRoute, departureTime, arrivalTime, service, status)
    values (1, '2027-01-13 08:00', '2027-01-13 10:00', 'economy', 'scheduled');
    set @trip_id = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 1, '2027-01-13 08:00', '2027-01-13 08:00');
    set @mid = last_insert_id();

    insert into trip_stop (idTrip, idRouteStop, scheduledArrival, scheduledDeparture)
    values (@trip_id, 2, '2027-01-13 10:00', '2027-01-13 10:00');
    set @vall = last_insert_id();

    insert into ticket (idTrip, idOriginStop, idDestinationStop, passenger, seatNumber, discount, finalPrice, status)
    values (@trip_id, @mid, @vall, 'Passenger 1', 5, 'none', 1600, 'issued');
    set @ticket_id = last_insert_id();

    insert into luggage (idTicket, description, weight, status)
    values (@ticket_id, 'blue suitcase', 8, 'checkedIn');
    set @luggage_id = last_insert_id();

    update luggage set status = 'inTransit' where id = @luggage_id;
    update luggage set status = 'unloaded' where id = @luggage_id;

    -- rejected: wrong id, then missing delivery time. Run each update separately.
    update luggage set status = 'delivered', presentedId = @luggage_id + 1, deliveredAt = now()
    where id = @luggage_id;

    update luggage set status = 'delivered', presentedId = @luggage_id
    where id = @luggage_id;

    -- expected after both rejections: unloaded, with no delivery time.
    select status, deliveredAt from luggage where id = @luggage_id;

    -- allowed: the id matches and the delivery time is present.
    update luggage set status = 'delivered', presentedId = @luggage_id, deliveredAt = now()
    where id = @luggage_id;

    -- a description change keeps the same status and adds no history entry.
    update luggage set description = 'blue suitcase with wheels' where id = @luggage_id;

    -- expected: checkedIn to inTransit, inTransit to unloaded, unloaded to delivered.
    select previousStatus, newStatus, changedAt from luggage_history
    where idLuggage = @luggage_id order by id;

    rollback;