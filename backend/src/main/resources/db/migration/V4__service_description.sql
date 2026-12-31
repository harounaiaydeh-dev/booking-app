-- What is included, in one line for customers. The detailer can change it.
ALTER TABLE service ADD COLUMN description TEXT NOT NULL DEFAULT '';

UPDATE service SET description = 'Hand wash, wheels, windows and door frames' WHERE name = 'Exterior wash';
UPDATE service SET description = 'Vacuum, seats, dashboard and the inside of the windows' WHERE name = 'Interior detail';
UPDATE service SET description = 'The wash and the interior, plus a polish and wax' WHERE name = 'Full detail';
