ALTER TABLE customers
ADD COLUMN rules_and_privacy_accepted BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE customers
SET rules_and_privacy_accepted = TRUE;
