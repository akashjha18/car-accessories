-- Run this in phpMyAdmin (SQL tab) on car_accessories_db
-- Creates the first admin login.
-- Email: admin@caraccessories.com
-- Password: admin@123  (hashed below with bcrypt — never stored as plain text)

INSERT INTO admins (name, email, password, role, status)
VALUES (
    'Admin',
    'admin@caraccessories.com',
    '$2b$10$QvHWRXpy.BMom2TNUorvT.tYT9ADIU8N76uzE6pV00FTyAp2VhvmC',
    'super_admin',
    'active'
);
