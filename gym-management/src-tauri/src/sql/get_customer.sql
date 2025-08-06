SELECT 
    customers.id,
    customers.first_name,
    customers.last_name,
    customers.fiscal_code,
    customers.medical_certificate_valid_until,
    customers.gym_program_number,
    customers.hidden,
    subscriptions.id AS subscription_id,
    subscription_types.title,
    subscription_types.id AS subscription_type_id,
    subscriptions.start,
    subscriptions.end,
    subscriptions.price,
    subscriptions.paid,
    subscriptions.days
FROM customers
LEFT JOIN subscriptions ON subscriptions.customer_id = customers.id
LEFT JOIN subscription_types ON subscriptions.subscription_type_id = subscription_types.id
WHERE customers.id = ?
ORDER BY customers.id, subscriptions.start
