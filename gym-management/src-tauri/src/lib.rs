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
    format!("Ciao! Lato server tutto ok.")
}

#[tauri::command]
#[specta::specta]
async fn customers(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<dto::CustomerWithSubscriptionsDTO>, ()> {
    let db = &state.db;

    let customers =
        sqlx::query!(
            "SELECT 
            customers.id,
            customers.first_name,
            customers.last_name,
            customers.fiscal_code,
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
            ORDER BY customers.id")
            .fetch_all(db)
            .await
            .expect("Failed to fetch customers");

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

#[tauri::command]
#[specta::specta]
async fn customer(
    state: tauri::State<'_, AppState>,
    id: i32,
) -> Result<dto::CustomerWithSubscriptionsDTO, ()> {
    let db = &state.db;

    let customer: dto::CustomerDTO = sqlx::query_as("SELECT * FROM customers WHERE id = ?")
        .bind(id)
        .fetch_one(db)
        .await
        .expect("Failed to fetch customer");

    let subscriptions: Vec<dto::SubscriptionDTO> =
        sqlx::query_as("SELECT * FROM subscriptions WHERE customer_id = ? ORDER BY start")
            .bind(customer.id)
            .fetch_all(db)
            .await
            .expect("Failed to fetch subscriptions");

    Ok(dto::CustomerWithSubscriptionsDTO {
        customer,
        subscriptions,
    })
}

#[tauri::command]
#[specta::specta]
async fn create_customer(
    state: tauri::State<'_, AppState>,
    user: dto::CreateCustomerDTO,
) -> Result<(), ()> {
    let db = &state.db;

    sqlx::query("INSERT INTO customers (first_name, last_name, fiscal_code) VALUES (?, ?, ?)")
        .bind(&user.first_name)
        .bind(&user.last_name)
        .bind(&user.fiscal_code)
        .execute(db)
        .await
        .expect("Failed to create user");

    Ok(())
}

#[tauri::command]
#[specta::specta]
async fn customer_notes(
    state: tauri::State<'_, AppState>,
) -> Result<Vec<dto::CustomerNoteDTO>, ()> {
    let db = &state.db;

    let customers: Vec<dto::CustomerNoteDTO> = sqlx::query_as("SELECT * FROM customer_notes")
        .fetch_all(db)
        .await
        .expect("Failed to fetch customer notes");

    Ok(customers)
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
        customer,
        create_customer,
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
