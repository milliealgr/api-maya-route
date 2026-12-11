use mayaroute_db;

-- trigger 1 - trip cancellation: releasing resources and updating statuses
-- cancel active tickets, release trip assignments and mark checked-in luggage for return.

drop trigger if exists after_cancel_trip;

create trigger after_cancel_trip
after update on trip
for each row
begin
    if new.status = 'canceled' and old.status != 'canceled' then
        update ticket
        set status = 'canceled', canceledAt = now()
        where idTrip = new.id and status in ('issued', 'confirmed');

        update driver_assignment
        set releasedAt = now()
        where idTrip = new.id and releasedAt is null;

        update bus_assignment
        set releasedAt = now()
        where idTrip = new.id and releasedAt is null;

        update platform_assignment p
        join trip_stop s on s.id = p.idTripStop
        set p.status = 'canceled'
        where s.idTrip = new.id and p.status in ('scheduled', 'occupied');

        update luggage l
        join ticket t on t.id = l.idTicket
        set l.status = 'returnPending'
        where t.idTrip = new.id and l.status = 'checkedIn';
    end if;
end;

-- trigger 2 - Ticket Sales: Checking Seat Availability by Route Segment
-- check seat availability before issuing or updating a ticket and prevent double booking on overlapping parts of the same trip.

drop procedure if exists check_ticket_seat;
create procedure check_ticket_seat(
    in ticket_id int, in trip_id int, in seat_number int,
    in origin_id int, in destination_id int
)
begin
    declare route_id int;
    declare origin_number int;
    declare destination_number int;
    declare conflicts int;

    -- check one sale at a time
    select idRoute into route_id from trip where id = trip_id for update;

    select r.stopNumber into origin_number
    from trip_stop s join route_stops r on r.id = s.idRouteStop
    where s.id = origin_id and s.idTrip = trip_id and r.idRoute = route_id;

    select r.stopNumber into destination_number
    from trip_stop s join route_stops r on r.id = s.idRouteStop
    where s.id = destination_id and s.idTrip = trip_id and r.idRoute = route_id;

    if origin_number is null or destination_number is null or origin_number >= destination_number then
        signal sqlstate '45000' set message_text = 'invalid stop sequence for this trip';
    end if;

    select count(*) into conflicts
    from ticket t
    join trip_stop origin 
        on origin.id = t.idOriginStop
    join route_stops first_stop 
        on first_stop.id = origin.idRouteStop
    join trip_stop destination 
        on destination.id = t.idDestinationStop
    join route_stops last_stop 
        on last_stop.id = destination.idRouteStop
    where t.idTrip = trip_id and t.seatNumber = seat_number
        and t.status in ('issued', 'confirmed')
        and (ticket_id is null or t.id != ticket_id)
        and origin_number < last_stop.stopNumber
        and destination_number > first_stop.stopNumber
    for share;

    if conflicts > 0 then
        signal sqlstate '45000' set message_text = 'seat already occupied on this segment';
    end if;
end;


drop trigger if exists before_insert_ticket;
create trigger before_insert_ticket
before insert on ticket
for each row
begin
    if new.status in ('issued', 'confirmed') then
        call check_ticket_seat(
            null, 
            new.idTrip, 
            new.seatNumber, 
            new.idOriginStop, 
            new.idDestinationStop);
    end if;
end;


drop trigger if exists before_update_ticket;
create trigger before_update_ticket
before update on ticket
for each row
begin
    if new.status in ('issued', 'confirmed') then
        call check_ticket_seat(
            old.id, 
            new.idTrip, 
            new.seatNumber, 
            new.idOriginStop, 
            new.idDestinationStop);
    end if;
end;

-- trigger 3 - Driver Assignment: License Validity, Schedule Conflicts and Minimum Rest
-- check the license through arrival and allow eight hours between active trips.

drop procedure if exists check_driver_assignment;
create procedure check_driver_assignment(in assignment_id int, in driver_id int, in trip_id int)
begin
    declare expiration date;
    declare departure_time datetime;
    declare arrival_time datetime;
    declare overlaps int;
    declare short_breaks int;

    select licenseExpiration into expiration from driver where id = driver_id for update;
    select departureTime, arrivalTime into departure_time, arrival_time from trip where id = trip_id for share;

    if expiration is null or expiration < date(arrival_time) then
        signal sqlstate '45000' set message_text = 'driver license must be valid through arrival';
    end if;

    -- compare against trips on either side, even when booked out of order.
    select count(case when t.departureTime < arrival_time and t.arrivalTime > departure_time then 1 end),
           count(case when t.arrivalTime <= departure_time or t.departureTime >= arrival_time then 1 end)
    into overlaps, short_breaks
    from driver_assignment a
    join trip t on t.id = a.idTrip
    where a.idDriver = driver_id and a.releasedAt is null and t.status != 'canceled'
        and (assignment_id is null or a.id != assignment_id)
        and t.departureTime < arrival_time + interval 8 hour
        and t.arrivalTime > departure_time - interval 8 hour
    for share;

    if overlaps > 0 then
        signal sqlstate '45000' set message_text = 'driver already assigned to an overlapping trip';
    end if;

    if short_breaks > 0 then
        signal sqlstate '45000' set message_text = 'driver needs eight hours of rest between trips';
    end if;
end;


drop trigger if exists before_insert_driver_assignment;
create trigger before_insert_driver_assignment
before insert on driver_assignment
for each row
begin
    if new.releasedAt is null then
        call check_driver_assignment(
            null, 
            new.idDriver, 
            new.idTrip);
    end if;
end;


drop trigger if exists before_update_driver_assignment;
create trigger before_update_driver_assignment
before update on driver_assignment
for each row
begin
    if new.releasedAt is null then
        call check_driver_assignment(
            old.id, 
            new.idDriver, 
            new.idTrip);
    end if;
end;

-- trigger 4 - Platform Reservations: Checking Capacity by Time Window
-- reserve a space only if there is room throughout the requested time window.

drop procedure if exists check_platform_capacity;
create procedure check_platform_capacity(
    in assignment_id int, in platform_id int, in start_time datetime, in end_time datetime
)
begin
    declare max_capacity int;
    declare peak_occupancy int;

    select capacity into max_capacity from platform where id = platform_id for update;

    -- count arrivals and departures at each time; a departing bus frees its space immediately.
    with reservations as (
        select scheduledStart, scheduledEnd from platform_assignment
        where idPlatform = platform_id and status in ('scheduled', 'occupied')
            and (assignment_id is null or id != assignment_id)
            and scheduledStart < end_time and scheduledEnd > start_time
        for share
    ), events as (
        select greatest(scheduledStart, start_time) as event_time, 1 as spaces_used from reservations
        union all
        select scheduledEnd, -1 from reservations
    ), occupancy as (
        select sum(sum(spaces_used)) over (order by event_time) as bus_count
        from events group by event_time
    )
    select coalesce(max(bus_count), 0) into peak_occupancy from occupancy;

    if peak_occupancy >= max_capacity then
        signal sqlstate '45000' set message_text = 'platform is full during this time window';
    end if;
end;


drop trigger if exists before_insert_platform_assignment;
create trigger before_insert_platform_assignment
before insert on platform_assignment
for each row
begin
    if new.status in ('scheduled', 'occupied') then
        call check_platform_capacity(
            null, new.idPlatform, 
            new.scheduledStart, 
            new.scheduledEnd);
    end if;
end;


drop trigger if exists before_update_platform_assignment;
create trigger before_update_platform_assignment
before update on platform_assignment
for each row
begin
    if new.status in ('scheduled', 'occupied') then
        call check_platform_capacity(
            old.id, 
            new.idPlatform, 
            new.scheduledStart, 
            new.scheduledEnd);
    end if;
end;

-- trigger 5 - Luggage Delivery: Checking the Luggage ID and Recording Status Changes
-- require the matching luggage id and delivery time at pickup, and record each status change.

drop trigger if exists after_update_luggage;
create trigger after_update_luggage
after update on luggage
for each row
begin
    if new.status = 'delivered' then
        if new.presentedId is null or new.presentedId != new.id then
            signal sqlstate '45000' set message_text = 'presented id must match the luggage id';
        end if;

        if new.deliveredAt is null then
            signal sqlstate '45000' set message_text = 'delivery time is required';
        end if;
    end if;

    if old.status != new.status then
        insert into luggage_history (idLuggage, previousStatus, newStatus, changedAt)
        values (new.id, old.status, new.status, now());
    end if;
end;