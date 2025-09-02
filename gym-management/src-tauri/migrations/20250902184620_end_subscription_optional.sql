ALTER TABLE subscriptions RENAME COLUMN end TO end_nonnull;

ALTER TABLE subscriptions ADD COLUMN end DATE;

UPDATE subscriptions SET end = end_nonnull;

ALTER TABLE subscriptions DROP COLUMN end_nonnull;
