-- Add migration script here
CREATE TABLE customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    nickname TEXT DEFAULT NULL,
    birth_date DATE,
    email TEXT DEFAULT NULL,
    phone_number TEXT,
    fiscal_code TEXT,
    address TEXT,
    postal_code TEXT,
    city TEXT,
    registered_on DATE DEFAULT NULL,
    medical_certificate_valid_until DATE DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE(first_name, last_name, fiscal_code)
);

CREATE TABLE customer_note ( 
    id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    customer_id INTEGER NOT NULL,
    note TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE

    UNIQUE(customer_id, note)
);
