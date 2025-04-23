#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use specta_typescript::Typescript;
use sqlx::sqlite::SqlitePool;
use tauri::Manager;
use tauri_specta::{collect_commands, Builder};
mod db;
mod models;

struct AppState {
    db: SqlitePool,
}

#[tauri::command]
#[specta::specta]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
#[specta::specta]
async fn users(state: tauri::State<'_, AppState>) -> Result<String, ()> {
    let db = &state.db;

    let result = sqlx::query_as!(models::CustomerNote, "SELECT * FROM customer_note")
        .fetch_all(db)
        .await
        .unwrap();

    Ok(format!("Fetched {} customers", result.len()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = Builder::<tauri::Wry>::new().commands(collect_commands![greet, users]);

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
