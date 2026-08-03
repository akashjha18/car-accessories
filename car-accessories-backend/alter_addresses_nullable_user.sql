-- Run this in phpMyAdmin (SQL tab) on car_accessories_db.
-- Allows an address row to exist without a user account, so guest
-- checkout orders can store a proper shipping address using the same
-- addresses table (instead of a separate guest-only structure).

ALTER TABLE addresses
DROP FOREIGN KEY fk_addresses_user;

-- Must keep UNSIGNED to exactly match users.id's type, or the FK re-add fails
ALTER TABLE addresses
MODIFY COLUMN user_id INT UNSIGNED NULL;

ALTER TABLE addresses
ADD CONSTRAINT fk_addresses_user
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
