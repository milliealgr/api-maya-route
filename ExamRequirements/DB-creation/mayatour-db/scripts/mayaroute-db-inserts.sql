use mayaroute_db;

start transaction;

insert into terminal (id, name) values
    (1, 'Mid'),
    (2, 'Vall'),
    (3, 'Cun'),
    (4, 'Mty');

insert into route (id, name) values
    (1, 'Mid - Mty'),
    (2, 'Cun - Mid');


insert into route_stops (id, idRoute, idTerminal, stopNumber, distance, arrivalMinutes, departureMinutes) values
    (1, 1, 1, 1, 0, 0, 0),
    (2, 1, 2, 2, 1600, 120, 130),
    (3, 1, 3, 3, 3150, 225, 265),
    (4, 1, 4, 4, 3850, 300, 300),
    (5, 2, 3, 1, 0, 0, 0),
    (6, 2, 2, 2, 1550, 125, 135),
    (7, 2, 1, 3, 3150, 225, 225);

insert into fare (idRouteStop, service, price) values
    (1, 'economy', 1600), (1, 'firstClass', 20000), (1, 'executive', 2500),
    (2, 'economy', 1500), (2, 'firstClass', 19000), (2, 'executive', 2400),
    (3, 'economy', 700),  (3, 'firstClass', 9000),  (3, 'executive', 1100),
    (5, 'economy', 1500), (5, 'firstClass', 19000), (5, 'executive', 2400),
    (6, 'economy', 1600), (6, 'firstClass', 20000), (6, 'executive', 2500);

insert into platform (idTerminal, name, operation, capacity) values
    (1, 'platform1', 'boarding', 1),
    (1, 'platform2', 'arrival', 1),
    (2, 'platform3', 'stopover', 1),
    (2, 'platform4', 'stopover', 2),
    (3, 'platform5', 'stopover', 1),
    (3, 'platform6', 'boarding', 1),
    (4, 'platform7', 'arrival', 1);

insert into bus (seatCount, seatLayout, requiredLicenseType, status) values
    (40, '2+2', 'license1', 'available'),
    (32, '2+2', 'license1', 'available'),
    (24, '2+1', 'license2', 'available'),
    (40, '2+2', 'license1', 'maintenance');

insert into driver (name, licenseType, licenseExpiration) values
    ('Eduardo Canul', 'license1', '2030-06-30'),
    ('Debora Teste', 'license1', '2031-03-15'),
    ('Paco Gerlo', 'license2', '2030-11-20'),
    ('Elber González', 'license1', '2025-05-10');

commit;
