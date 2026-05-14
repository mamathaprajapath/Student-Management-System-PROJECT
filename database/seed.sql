INSERT OR IGNORE INTO departments VALUES
(101,'CSE'),
(102,'ECE'),
(103,'MBA');

INSERT OR IGNORE INTO students VALUES
(1,'Mamatha',22,'Female',101),
(2,'Nisha',21,'Female',102),
(3,'Rahul',23,'Male',103);

INSERT OR IGNORE INTO courses VALUES
(201,'SQL',4,101),
(202,'Python',3,101),
(203,'DBMS',4,102);

INSERT OR IGNORE INTO enrollments VALUES
(1,1,201),
(2,1,202),
(3,2,203);

INSERT OR IGNORE INTO attendance VALUES
(1,1,'2026-05-14','Present'),
(2,2,'2026-05-14','Absent');

INSERT OR IGNORE INTO marks VALUES
(1,1,'SQL',95,'A'),
(2,2,'DBMS',88,'B+');
