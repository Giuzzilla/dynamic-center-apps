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
    customers.hidden,
    customers.gym_program_number,
    customers.rules_and_privacy_accepted,
    subscriptions.id AS subscription_id,
    subscription_types.title,
    subscription_types.id AS subscription_type_id,
    subscriptions.start,
    subscriptions.end,
    subscriptions.price,
    subscriptions.paid,
    subscriptions.days,
    subscriptions.offer_name,
    subscriptions.skip_july_option
FROM customers
LEFT JOIN subscriptions ON subscriptions.customer_id = customers.id
LEFT JOIN subscription_types ON subscriptions.subscription_type_id = subscription_types.id
ORDER BY customers.id
