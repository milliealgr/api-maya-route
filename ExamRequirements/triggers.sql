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