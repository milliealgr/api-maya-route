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