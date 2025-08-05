-- Add migration script here
CREATE TABLE subscription_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    title TEXT NOT NULL,
    can_have_days BOOLEAN NOT NULL,

    UNIQUE(title)
);


INSERT INTO subscription_types (title, can_have_days) VALUES ('Palestra', FALSE), ('Pilates', TRUE), ('Yoga', TRUE);


CREATE TABLE subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    subscription_type_id INTEGER NOT NULL,
    customer_id INTEGER NOT NULL,
    start DATE DEFAULT NULL,
    end DATE DEFAULT NULL,
    price REAL DEFAULT NULL,
    paid REAL DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    days CHARACTER(7) DEFAULT NULL,

    FOREIGN KEY (subscription_type_id) REFERENCES subscription_types(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

