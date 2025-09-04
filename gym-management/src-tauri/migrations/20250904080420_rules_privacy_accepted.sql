ALTER TABLE customers
ADD COLUMN rules_and_privacy_accepted BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE customers AS c1
SET rules_and_privacy_accepted = TRUE
FROM customers AS c2
INNER JOIN subscriptions AS s ON c2.id = s.customer_id
WHERE c1.id = c2.id AND s.end IS NOT NULL AND s.end > DATETIME('now', '-365 days');
