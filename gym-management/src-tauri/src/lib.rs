#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use itertools::Itertools;

use specta_typescript::Typescript;
use sqlx::sqlite::SqlitePool;
use tauri::{AppHandle, Manager};
use tauri_specta::{collect_commands, Builder};
mod db;
mod dto;
mod models;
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
            };

            let subscriptions = customer_with_subscriptions
                .filter(|row| row.title.is_some())
                .map(|row| dto::SubscriptionDTO {
                    id: row.subscription_id as u32,
                    title: row.title.expect("Must have title").clone(),
                    start: row.start,
                    end: row.end,
                    price: row.price,
                    paid: row.paid,
                })
                .collect();

            dto::CustomerWithSubscriptionsDTO {
                customer,
                subscriptions,
            }
        })
        .collect())
}

// #[tauri::command]
// #[specta::specta]
// async fn customer(
//     state: tauri::State<'_, AppState>,
//     id: i32,
// ) -> Result<dto::CustomerWithSubscriptionsDTO, ()> {
//     let db = &state.db;

//     let rows = sqlx::query_file!("src/sql/get_customer.sql", id)
//         .fetch_all(db)
//         .await
//         .expect("Failed to fetch customer");

//     Ok(rows
//         .into_iter()
//         .chunk_by(|row| row.id)
//         .into_iter()
//         .next()
//         .map(|(id, group)| {
//             let mut customer_with_subscriptions = group.peekable();

//             let first = customer_with_subscriptions
//                 .peek()
//                 .expect("Group should not be empty");

//             let customer = dto::CustomerDTO {
//                 id: id as u32,
//                 first_name: first.first_name.clone(),
//                 last_name: first.last_name.clone(),
//                 fiscal_code: first.fiscal_code.clone(),
//                 nickname: first.nickname.clone(),
//                 email: first.email.clone(),
//                 phone_number: first.phone_number.clone(),
//                 address: first.address.clone(),
//                 postal_code: first.postal_code.clone(),
//                 city: first.city.clone(),
//                 registered_on: first.registered_on,
//                 birth_date: first.birth_date,
//                 created_at: first.created_at,
//                 medical_certificate_valid_until: first.medical_certificate_valid_until,
//             };

//             let subscriptions = customer_with_subscriptions
//                 .filter(|row| row.title.is_some())
//                 .map(|row| dto::SubscriptionDTO {
//                     id: row.subscription_id as u32,
//                     title: row.title.expect("Must have title").clone(),
//                     start: row.start,
//                     end: row.end,
//                     price: row.price,
//                     paid: row.paid,
//                 })
//                 .collect();

//             dto::CustomerWithSubscriptionsDTO {
//                 customer,
//                 subscriptions,
//             }
//         })
//         .expect("No customer found"))
// }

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
        nickname,
        registered_on,
        address,
        postal_code,
        city,
        birth_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     RETURNING id",
        customer.first_name,
        customer.last_name,
        customer.fiscal_code,
        customer.nickname,
        customer.registered_on,
        customer.address,
        customer.postal_code,
        customer.city,
        customer.birth_date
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
    })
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
        create_note,
        edit_note,
        delete_note,
        delete_all_customers,
        import_dbf,
        customer_notes
    ]);

    #[cfg(debug_assertions)]
    builder
        .export(Typescript::default(), "../src/bindings.ts")
        .expect("Failed to export typescript bindings");

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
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
