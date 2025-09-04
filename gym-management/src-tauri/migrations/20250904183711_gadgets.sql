CREATE TABLE gadget_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

INSERT INTO gadget_types (name) VALUES ('Gadget 1'), ('Gadget 2');

CREATE TABLE gadget_customer_association (
    customer_id INTEGER NOT NULL,
    gadget_type_id INTEGER NOT NULL,

    PRIMARY KEY (customer_id, gadget_type_id),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (gadget_type_id) REFERENCES gadget_types(id) ON DELETE CASCADE
);

INSERT INTO gadget_customer_association (customer_id, gadget_type_id)
SELECT c.id, 2
FROM customers AS c
WHERE c.hidden = TRUE;

