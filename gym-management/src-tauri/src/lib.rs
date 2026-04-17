#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]
#![feature(stmt_expr_attributes)]

use itertools::Itertools;

use chrono::NaiveDate;
use specta_typescript::Typescript;
use sqlx::sqlite::SqlitePool;
use tauri::{AppHandle, Manager};
use tauri_specta::{Builder, collect_commands};

mod db;
mod dto;
mod services;

struct AppState {
    db: SqlitePool,
}

#[tauri::command]
#[specta::specta]
fn greet() -> String {
    "Ciao! Lato server tutto ok.".to_string()
}

#[tauri::command]
#[specta::specta]
async fn customers(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<dto::CustomerWithSubscriptionsDTO>, String> {
    let db = &state.db;

    let customers = sqlx::query_file!("src/sql/get_customers.sql")
        .fetch_all(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel recuperare i clienti: {e}");
            "Fallito nel recuperare i clienti".to_string()
        })?;

    Ok(customers
        .into_iter()
        .chunk_by(|row| row.id)
        .into_iter()
        .map(|(id, group)| {
            let mut customer_with_subscriptions = group.peekable();

            let first = customer_with_subscriptions
                .peek()
                .expect("Group should not be empty");

            let customer = dto::CustomerDTO {
                id: id as u32,
                first_name: first.first_name.clone(),
                last_name: first.last_name.clone(),
                fiscal_code: first.fiscal_code.clone(),
                nickname: first.nickname.clone(),
                email: first.email.clone(),
                phone_number: first.phone_number.clone(),
                address: first.address.clone(),
                postal_code: first.postal_code.clone(),
                city: first.city.clone(),
                registered_on: first.registered_on,
                birth_date: first.birth_date,
                created_at: first.created_at,
                medical_certificate_valid_until: first.medical_certificate_valid_until,
                hidden: first.hidden,
                gym_program_number: first.gym_program_number.clone(),
                rules_and_privacy_accepted: first.rules_and_privacy_accepted,
            };

            let subscriptions = customer_with_subscriptions
                .filter(|row| row.title.is_some() && row.end.is_some())
                .map(|row| dto::SubscriptionDTO {
                    id: row.subscription_id as u32,
                    title: row.title.expect("Must have title").clone(),
                    subscription_type_id: row.subscription_type_id as u32,
                    start: row.start,
                    end: row.end,
                    price: row.price,
                    paid: row.paid,
                    days: row.days,
                    offer_name: row.offer_name,
                    skip_july_option: row.skip_july_option.unwrap_or(false),
                })
                .collect();

            dto::CustomerWithSubscriptionsDTO {
                customer,
                subscriptions,
            }
        })
        .collect())
}

#[tauri::command]
#[specta::specta]
async fn create_customer(
    customer: dto::CreateCustomerDTO,
    state: tauri::State<'_, AppState>,
) -> Result<dto::CustomerDTO, String> {
    let db = &state.db;

    let id = sqlx::query_scalar!(
        "INSERT INTO customers (
        first_name,
        last_name,
        fiscal_code,
        email,
        phone_number,
        nickname,
        registered_on,
        address,
        postal_code,
        city,
        birth_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING id",
        customer.first_name,
        customer.last_name,
        customer.fiscal_code,
        customer.email,
        customer.phone_number,
        customer.nickname,
        customer.registered_on,
        customer.address,
        customer.postal_code,
        customer.city,
        customer.birth_date,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Failed to create customer: {e}");
        "Fallito nel creare il cliente".to_string()
    })?;

    let customer_return = sqlx::query!("SELECT * FROM customers WHERE id = ?", id)
        .fetch_one(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel recuperare il cliente creato: {e}");
            "Fallito nel recuperare il cliente creato".to_string()
        })?;

    Ok(dto::CustomerDTO {
        id: customer_return.id as u32,
        first_name: customer_return.first_name,
        last_name: customer_return.last_name,
        fiscal_code: customer_return.fiscal_code,
        nickname: customer_return.nickname,
        birth_date: customer_return.birth_date,
        email: customer_return.email,
        phone_number: customer_return.phone_number,
        address: customer_return.address,
        postal_code: customer_return.postal_code,
        city: customer_return.city,
        registered_on: customer_return.registered_on,
        created_at: customer_return.created_at,
        medical_certificate_valid_until: customer_return.medical_certificate_valid_until,
        hidden: customer_return.hidden,
        gym_program_number: customer_return.gym_program_number,
        rules_and_privacy_accepted: customer_return.rules_and_privacy_accepted,
    })
}

#[tauri::command]
#[specta::specta]
async fn edit_customer(
    state: tauri::State<'_, AppState>,
    edit_customer_dto: dto::EditCustomerDTO,
) -> Result<dto::CustomerDTO, String> {
    let db = &state.db;

    let customer = sqlx::query!(
        "UPDATE customers
        SET
            first_name = ?,
            last_name = ?,
            fiscal_code = ?,
            email = ?,
            phone_number = ?,
            nickname = ?,
            registered_on = ?,
            address = ?,
            postal_code = ?,
            city = ?,
            birth_date = ?
        WHERE id = ?
        RETURNING
            id,
            first_name,
            last_name,
            fiscal_code,
            nickname,
            birth_date,
            email,
            phone_number,
            address,
            postal_code,
            city,
            registered_on,
            created_at,
            medical_certificate_valid_until,
            hidden,
            gym_program_number,
            rules_and_privacy_accepted
        ",
        edit_customer_dto.first_name,
        edit_customer_dto.last_name,
        edit_customer_dto.fiscal_code,
        edit_customer_dto.email,
        edit_customer_dto.phone_number,
        edit_customer_dto.nickname,
        edit_customer_dto.registered_on,
        edit_customer_dto.address,
        edit_customer_dto.postal_code,
        edit_customer_dto.city,
        edit_customer_dto.birth_date,
        edit_customer_dto.id
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il cliente: {e}");
        "Fallito nel modificare il cliente".to_string()
    })
    .map(|customer_return| dto::CustomerDTO {
        id: customer_return.id as u32,
        first_name: customer_return.first_name,
        last_name: customer_return.last_name,
        fiscal_code: customer_return.fiscal_code,
        nickname: customer_return.nickname,
        birth_date: customer_return.birth_date,
        email: customer_return.email,
        phone_number: customer_return.phone_number,
        address: customer_return.address,
        postal_code: customer_return.postal_code,
        city: customer_return.city,
        registered_on: customer_return.registered_on,
        created_at: customer_return.created_at,
        medical_certificate_valid_until: customer_return.medical_certificate_valid_until,
        hidden: customer_return.hidden,
        gym_program_number: customer_return.gym_program_number,
        rules_and_privacy_accepted: customer_return.rules_and_privacy_accepted,
    })?;

    Ok(customer)
}

#[tauri::command]
#[specta::specta]
async fn edit_customer_medical_certificate(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
    medical_certificate_valid_until: Option<NaiveDate>,
) -> Result<dto::CustomerDTO, String> {
    let db = &state.db;

    let customer = sqlx::query!(
        "UPDATE customers
        SET
            medical_certificate_valid_until = ?
        WHERE id = ?
        RETURNING
            id,
            first_name,
            last_name,
            fiscal_code,
            nickname,
            birth_date,
            email,
            phone_number,
            address,
            postal_code,
            city,
            registered_on,
            created_at,
            medical_certificate_valid_until,
            hidden,
            gym_program_number,
            rules_and_privacy_accepted
        ",
        medical_certificate_valid_until,
        customer_id,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il certificato medico: {e}");
        "Fallito nel modificare il certificato medico".to_string()
    })
    .map(|customer_return| dto::CustomerDTO {
        id: customer_return.id as u32,
        first_name: customer_return.first_name,
        last_name: customer_return.last_name,
        fiscal_code: customer_return.fiscal_code,
        nickname: customer_return.nickname,
        birth_date: customer_return.birth_date,
        email: customer_return.email,
        phone_number: customer_return.phone_number,
        address: customer_return.address,
        postal_code: customer_return.postal_code,
        city: customer_return.city,
        registered_on: customer_return.registered_on,
        created_at: customer_return.created_at,
        medical_certificate_valid_until: customer_return.medical_certificate_valid_until,
        hidden: customer_return.hidden,
        gym_program_number: customer_return.gym_program_number,
        rules_and_privacy_accepted: customer_return.rules_and_privacy_accepted,
    })?;

    Ok(customer)
}

#[tauri::command]
#[specta::specta]
async fn edit_customer_gym_program_number(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
    gym_program_number: Option<String>,
) -> Result<dto::CustomerDTO, String> {
    let db = &state.db;

    let customer = sqlx::query!(
        "UPDATE customers
        SET
            gym_program_number = ?
        WHERE id = ?
        RETURNING
            id,
            first_name,
            last_name,
            fiscal_code,
            nickname,
            birth_date,
            email,
            phone_number,
            address,
            postal_code,
            city,
            registered_on,
            created_at,
            medical_certificate_valid_until,
            hidden,
            gym_program_number,
            rules_and_privacy_accepted
        ",
        gym_program_number,
        customer_id,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il certificato medico: {e}");
        "Fallito nel modificare il certificato medico".to_string()
    })
    .map(|customer_return| dto::CustomerDTO {
        id: customer_return.id as u32,
        first_name: customer_return.first_name,
        last_name: customer_return.last_name,
        fiscal_code: customer_return.fiscal_code,
        nickname: customer_return.nickname,
        birth_date: customer_return.birth_date,
        email: customer_return.email,
        phone_number: customer_return.phone_number,
        address: customer_return.address,
        postal_code: customer_return.postal_code,
        city: customer_return.city,
        registered_on: customer_return.registered_on,
        created_at: customer_return.created_at,
        medical_certificate_valid_until: customer_return.medical_certificate_valid_until,
        hidden: customer_return.hidden,
        gym_program_number: customer_return.gym_program_number,
        rules_and_privacy_accepted: customer_return.rules_and_privacy_accepted,
    })?;

    Ok(customer)
}

#[tauri::command]
#[specta::specta]
async fn edit_customer_rules_and_privacy_accepted(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
    rules_and_privacy_accepted: bool,
) -> Result<dto::CustomerDTO, String> {
    let db = &state.db;

    let customer = sqlx::query!(
        "UPDATE customers
        SET
            rules_and_privacy_accepted = ?
        WHERE id = ?
        RETURNING
            id,
            first_name,
            last_name,
            fiscal_code,
            nickname,
            birth_date,
            email,
            phone_number,
            address,
            postal_code,
            city,
            registered_on,
            created_at,
            medical_certificate_valid_until,
            hidden,
            gym_program_number,
            rules_and_privacy_accepted
        ",
        rules_and_privacy_accepted,
        customer_id,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il certificato medico: {e}");
        "Fallito nel modificare il certificato medico".to_string()
    })
    .map(|customer_return| dto::CustomerDTO {
        id: customer_return.id as u32,
        first_name: customer_return.first_name,
        last_name: customer_return.last_name,
        fiscal_code: customer_return.fiscal_code,
        nickname: customer_return.nickname,
        birth_date: customer_return.birth_date,
        email: customer_return.email,
        phone_number: customer_return.phone_number,
        address: customer_return.address,
        postal_code: customer_return.postal_code,
        city: customer_return.city,
        registered_on: customer_return.registered_on,
        created_at: customer_return.created_at,
        medical_certificate_valid_until: customer_return.medical_certificate_valid_until,
        hidden: customer_return.hidden,
        gym_program_number: customer_return.gym_program_number,
        rules_and_privacy_accepted: customer_return.rules_and_privacy_accepted,
    })?;

    Ok(customer)
}

#[tauri::command]
#[specta::specta]
async fn delete_all_customers(state: tauri::State<'_, AppState>) -> Result<(), String> {
    let db = &state.db;

    sqlx::query("DELETE FROM customers")
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel eliminare tutti i clienti: {e}");
            "Fallito nel eliminare tutti i clienti".to_string()
        })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn customer_notes(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
) -> Result<Vec<dto::CustomerNoteDTO>, String> {
    let db = &state.db;

    let notes = sqlx::query!(
        "SELECT * FROM customer_notes WHERE customer_id = ? ORDER BY created_at DESC",
        customer_id
    )
    .fetch_all(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel recuperare le note del cliente: {e}");
        "Fallito nel recuperare le note del cliente".to_string()
    })?
    .into_iter()
    .map(|note| dto::CustomerNoteDTO {
        id: note.id as u32,
        customer_id: note.customer_id as u32,
        note: note.note,
        created_at: note.created_at,
    })
    .collect();

    Ok(notes)
}

#[tauri::command]
#[specta::specta]
async fn create_note(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
    note: String,
) -> Result<dto::CustomerNoteDTO, String> {
    let db = &state.db;

    let note = sqlx::query!(
        "INSERT INTO customer_notes (customer_id, note) VALUES (?, ?) RETURNING id, customer_id, note, created_at",
        customer_id,
        note
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel creare la nota del cliente: {e}");
        "Fallito nel creare la nota del cliente".to_string()
    })
    .map(|note| dto::CustomerNoteDTO {
        id: note.id as u32,
        customer_id: note.customer_id as u32,
        note: note.note,
        created_at: note.created_at,
    })?;

    Ok(note)
}

#[tauri::command]
#[specta::specta]
async fn edit_note(
    state: tauri::State<'_, AppState>,
    note_id: u32,
    new_note: String,
) -> Result<dto::CustomerNoteDTO, String> {
    let db = &state.db;

    let note =sqlx::query!(
        "UPDATE customer_notes SET note = ? WHERE id = ? RETURNING id, customer_id, note, created_at",
        new_note,
        note_id
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare la nota: {e}");
        "Fallito nel modificare la nota".to_string()
    }).map(|note| dto::CustomerNoteDTO {
            id: note.id as u32,
            customer_id: note.customer_id as u32,
            note: note.note,
            created_at: note.created_at,
        })?;

    Ok(note)
}

#[tauri::command]
#[specta::specta]
async fn delete_customer(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
) -> Result<(), String> {
    let db = &state.db;

    sqlx::query!("DELETE FROM customers WHERE id = ?", customer_id)
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel eliminare il cliente: {e}");
            "Fallito nel eliminare il cliente".to_string()
        })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn delete_note(state: tauri::State<'_, AppState>, note_id: u32) -> Result<(), String> {
    let db = &state.db;

    sqlx::query!("DELETE FROM customer_notes WHERE id = ?", note_id)
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel eliminare la nota: {e}");
            "Fallito nel eliminare la nota".to_string()
        })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn create_subscription(
    state: tauri::State<'_, AppState>,
    create_subscription_dto: dto::CreateSubscriptionDTO,
) -> Result<dto::SubscriptionDTO, String> {
    let db = &state.db;

    let subscription_id = sqlx::query_scalar!(
        "INSERT INTO subscriptions (customer_id, subscription_type_id, start, end, price, paid, days, offer_name, skip_july_option) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id",
        create_subscription_dto.customer_id,
        create_subscription_dto.subscription_type_id,
        create_subscription_dto.start,
        create_subscription_dto.end,
        create_subscription_dto.price,
        create_subscription_dto.paid,
        create_subscription_dto.days,
        create_subscription_dto.offer_name,
        create_subscription_dto.skip_july_option,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel creare l'abbonamento: {e}");
        "Fallito nel creare l'abbonamento".to_string()
    })?;

    let subscription_return = sqlx::query!(
        "SELECT s.*, st.title FROM subscriptions s INNER JOIN subscription_types st ON st.id = s.subscription_type_id WHERE s.id = ?",
        subscription_id,
    ).fetch_one(db).await.map_err(|e| {
        eprintln!("Fallito nel recuperare l'abbonamento creato: {e}");
        "Fallito nel recuperare l'abbonamento creato".to_string()
    }).map(|record| dto::SubscriptionDTO {
        id: record.id as u32,
        title: record.title,
        subscription_type_id: record.subscription_type_id as u32,
        start: record.start,
        end: record.end,
        price: record.price,
        paid: record.paid,
        days: record.days,
        offer_name: record.offer_name,
        skip_july_option: record.skip_july_option,
    })?;

    Ok(subscription_return)
}

#[tauri::command]
#[specta::specta]
async fn edit_subscription(
    state: tauri::State<'_, AppState>,
    edit_subscription_dto: dto::EditSubscriptionDTO,
) -> Result<dto::SubscriptionDTO, String> {
    let db = &state.db;

    let subscription_id = sqlx::query_scalar!(
        "UPDATE subscriptions SET start = ?, end = ?, price = ?, paid = ?, days = ?, offer_name = ?, skip_july_option = ? WHERE id = ? RETURNING id",
        edit_subscription_dto.start,
        edit_subscription_dto.end,
        edit_subscription_dto.price,
        edit_subscription_dto.paid,
        edit_subscription_dto.days,
        edit_subscription_dto.offer_name,
        edit_subscription_dto.skip_july_option,
        edit_subscription_dto.id,
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare l'abbonamento: {e}");
        "Fallito nel modificare l'abbonamento".to_string()
    })?;

    let subscription_return = sqlx::query!(
        "SELECT s.*, st.title FROM subscriptions s INNER JOIN subscription_types st ON st.id = s.subscription_type_id WHERE s.id = ?",
        subscription_id,
    ).fetch_one(db).await.map_err(|e| {
        eprintln!("Fallito nel recuperare l'abbonamento modificato: {e}");
        "Fallito nel recuperare l'abbonamento modificato".to_string()
    }).map(|record| dto::SubscriptionDTO {
        id: record.id as u32,
        title: record.title,
        subscription_type_id: record.subscription_type_id as u32,
        start: record.start,
        end: record.end,
        price: record.price,
        paid: record.paid,
        days: record.days,
        offer_name: record.offer_name,
        skip_july_option: record.skip_july_option,
    })?;

    Ok(subscription_return)
}

#[tauri::command]
#[specta::specta]
async fn delete_subscription(
    state: tauri::State<'_, AppState>,
    subscription_id: u32,
) -> Result<(), String> {
    let db = &state.db;

    sqlx::query!("DELETE FROM subscriptions WHERE id = ?", subscription_id)
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel eliminare l'abbonamento: {e}");
            "Fallito nel eliminare l'abbonamento".to_string()
        })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn subscription_types(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<dto::SubscriptionTypeDTO>, String> {
    let db = &state.db;

    let types = sqlx::query!("SELECT * FROM subscription_types ORDER BY id",)
        .fetch_all(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel recuperare i tipi di abbonamenti: {e}");
            "Fallito nel recuperare i tipi di abbonamenti".to_string()
        })?
        .into_iter()
        .map(|sub_type| dto::SubscriptionTypeDTO {
            id: sub_type.id as u32,
            title: sub_type.title,
            can_have_days: sub_type.can_have_days,
        })
        .collect();

    Ok(types)
}

#[tauri::command]
#[specta::specta]
async fn create_subscription_type(
    state: tauri::State<'_, AppState>,
    title: String,
    can_have_days: bool,
) -> Result<dto::SubscriptionTypeDTO, String> {
    let db = &state.db;

    let sub_type = sqlx::query!(
        "INSERT INTO subscription_types (title, can_have_days) VALUES (?, ?) RETURNING id, title, can_have_days",
        title,
        can_have_days
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel creare il tipo di abbonamento: {e}");
        "Fallito nel creare il tipo di abbonamento".to_string()
    })
    .map(|sub_type| dto::SubscriptionTypeDTO {
        id: sub_type.id as u32,
        title: sub_type.title,
        can_have_days: sub_type.can_have_days,
    })?;

    Ok(sub_type)
}

#[tauri::command]
#[specta::specta]
async fn edit_subscription_type(
    state: tauri::State<'_, AppState>,
    req: dto::SubscriptionTypeDTO,
) -> Result<dto::SubscriptionTypeDTO, String> {
    let db = &state.db;

    let sub_type = sqlx::query!(
        "UPDATE subscription_types SET title = ?, can_have_days = ? WHERE id = ? RETURNING id, title, can_have_days",
        req.title,
        req.can_have_days,
        req.id
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il tipo di abbonamento: {e}");
        "Fallito nel modificare il tipo di abbonamento".to_string()
    }).map(|sub_type| dto::SubscriptionTypeDTO {
            id: sub_type.id as u32,
            title: sub_type.title,
            can_have_days: sub_type.can_have_days,
        })?;

    Ok(sub_type)
}

#[tauri::command]
#[specta::specta]
async fn delete_subscription_type(
    state: tauri::State<'_, AppState>,
    subscription_type_id: u32,
) -> Result<(), String> {
    let db = &state.db;

    sqlx::query!(
        "DELETE FROM subscription_types WHERE id = ?",
        subscription_type_id
    )
    .execute(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel eliminare il tipo di abbonamento: {e}");
        "Fallito nel eliminare il tipo di abbonamento".to_string()
    })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn gadget_types(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<dto::GadgetTypeDTO>, String> {
    let db = &state.db;

    let types = sqlx::query!("SELECT * FROM gadget_types ORDER BY id",)
        .fetch_all(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel recuperare i tipi di gadget: {e}");
            "Fallito nel recuperare i tipi di gadget".to_string()
        })?
        .into_iter()
        .map(|gadget_type| dto::GadgetTypeDTO {
            id: gadget_type.id as u32,
            name: gadget_type.name,
        })
        .collect();

    Ok(types)
}

#[tauri::command]
#[specta::specta]
async fn customer_gadgets(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
) -> Result<Vec<dto::GadgetTypeDTO>, String> {
    let db = &state.db;

    let gadgets = sqlx::query!("SELECT gadget_types.id, gadget_types.name FROM gadget_types INNER JOIN gadget_customer_association ON gadget_types.id = gadget_customer_association.gadget_type_id WHERE gadget_customer_association.customer_id = ? ORDER BY gadget_types.id", customer_id)
        .fetch_all(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel recuperare i gadget: {e}");
            "Fallito nel recuperare i gadget".to_string()
        })?
        .into_iter()
        .map(|gadget| dto::GadgetTypeDTO {
            id: gadget.id.expect("Missing gadget ID") as u32,
            name: gadget.name,
        })
        .collect();

    Ok(gadgets)
}

#[tauri::command]
#[specta::specta]
async fn create_gadget_type(
    state: tauri::State<'_, AppState>,
    name: String,
) -> Result<dto::GadgetTypeDTO, String> {
    let db = &state.db;

    let gadget_type = sqlx::query!(
        "INSERT INTO gadget_types (name) VALUES (?) RETURNING id, name",
        name
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel creare il tipo di gadget: {e}");
        "Fallito nel creare il tipo di gadget".to_string()
    })
    .map(|gadget_type| dto::GadgetTypeDTO {
        id: gadget_type.id as u32,
        name: gadget_type.name,
    })?;

    Ok(gadget_type)
}

#[tauri::command]
#[specta::specta]
async fn edit_gadget_type(
    state: tauri::State<'_, AppState>,
    gadget_type_id: u32,
    name: String,
) -> Result<dto::GadgetTypeDTO, String> {
    let db = &state.db;

    let gadget_type = sqlx::query!(
        "UPDATE gadget_types SET name = ? WHERE id = ? RETURNING id, name",
        name,
        gadget_type_id
    )
    .fetch_one(db)
    .await
    .map_err(|e| {
        eprintln!("Fallito nel modificare il tipo di gadget: {e}");
        "Fallito nel modificare il tipo di gadget".to_string()
    })
    .map(|gadget_type| dto::GadgetTypeDTO {
        id: gadget_type.id as u32,
        name: gadget_type.name,
    })?;

    Ok(gadget_type)
}

#[tauri::command]
#[specta::specta]
async fn delete_gadget_type(
    state: tauri::State<'_, AppState>,
    gadget_type_id: u32,
) -> Result<(), String> {
    let db = &state.db;

    if gadget_type_id == 2 {
        return Err("Non puoi eliminare questo tipo di gadget".to_string());
    }

    sqlx::query!("DELETE FROM gadget_types WHERE id = ?", gadget_type_id)
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel eliminare il tipo di gadget: {e}");
            "Fallito nel eliminare il tipo di gadget".to_string()
        })?;

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn assign_gadget_type(
    state: tauri::State<'_, AppState>,
    customer_id: u32,
    gadget_type_id: u32,
    assign: bool,
) -> Result<(), String> {
    let db = &state.db;

    if !assign {
        sqlx::query!(
            "DELETE FROM gadget_customer_association WHERE customer_id = ? AND gadget_type_id = ?",
            customer_id,
            gadget_type_id
        )
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel rimuovere il tipo di gadget: {e}");
            "Fallito nel rimuovere il tipo di gadget".to_string()
        })?;
    } else {
        sqlx::query!(
            "INSERT INTO gadget_customer_association (customer_id, gadget_type_id) VALUES (?, ?)",
            customer_id,
            gadget_type_id
        )
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel assegnare il tipo di gadget: {e}");
            "Fallito nel assegnare il tipo di gadget".to_string()
        })?;
    }

    if gadget_type_id == 2 {
        sqlx::query!(
            "UPDATE customers SET hidden = ? WHERE id = ?",
            assign,
            customer_id
        )
        .execute(db)
        .await
        .map_err(|e| {
            eprintln!("Fallito nel modificare il tipo di gadget: {e}");
            "Fallito nel modificare il tipo di gadget".to_string()
        })?;
    }

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn import_dbf(app: AppHandle, state: tauri::State<'_, AppState>) -> Result<(), String> {
    let mut path = app.path().app_data_dir().expect("failed to get data_dir");
    path.push("PAL.DBF");

    services::import_dbf_file(path.to_str().expect("path should be something"), &state.db)
        .await
        .map_err(|e| format!("Failed to import DBF file: {e}"))?;

    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = Builder::<tauri::Wry>::new().commands(collect_commands![
        greet,
        customers,
        // customer,
        create_customer,
        edit_customer,
        edit_customer_medical_certificate,
        edit_customer_gym_program_number,
        edit_customer_rules_and_privacy_accepted,
        delete_customer,
        create_note,
        edit_note,
        delete_note,
        create_subscription,
        edit_subscription,
        delete_subscription,
        subscription_types,
        create_subscription_type,
        edit_subscription_type,
        delete_subscription_type,
        delete_all_customers,
        import_dbf,
        customer_notes,
        customer_gadgets,
        gadget_types,
        create_gadget_type,
        edit_gadget_type,
        delete_gadget_type,
        assign_gadget_type
    ]);

    #[cfg(debug_assertions)]
    builder
        .export(Typescript::default(), "../src/bindings.ts")
        .expect("Failed to export typescript bindings");

    let mut tauri_builder = tauri::Builder::default();

    #[cfg(desktop)]
    {
        tauri_builder =
            tauri_builder.plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}));
    }

    tauri_builder
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(builder.invoke_handler())
        .setup(|app| {
            tauri::async_runtime::block_on(async move {
                let db = db::setup_db(app).await;

                app.manage(AppState { db });
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
