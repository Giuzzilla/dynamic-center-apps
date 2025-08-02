SELECT 
    customers.id,
    customers.first_name,
    customers.last_name,
    customers.fiscal_code,
    customers.nickname,
    customers.email,
    customers.phone_number,
    customers.address,
    customers.postal_code,
    customers.city,
    customers.registered_on,
    customers.birth_date,
    customers.created_at,
    customers.medical_certificate_valid_until,
    subscriptions.id AS subscription_id,
    subscription_types.title,
    subscriptions.start,
    subscriptions.end,
    subscriptions.price,
    subscriptions.paid
FROM customers 
LEFT JOIN subscriptions ON subscriptions.customer_id = customers.id
LEFT JOIN subscription_types ON subscriptions.subscription_type_id = subscription_types.id
ORDER BY customers.id
