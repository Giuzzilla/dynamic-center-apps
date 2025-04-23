use sqlx::migrate::MigrateDatabase;
use sqlx::sqlite::{
    Sqlite, SqliteConnectOptions, SqliteJournalMode, SqlitePool, SqliteSynchronous,
};
use std::str::FromStr;
use tauri::{App, Manager};

pub async fn setup_db(app: &App) -> SqlitePool {
    let mut path = app.path().app_data_dir().expect("failed to get data_dir");

    match std::fs::create_dir_all(path.clone()) {
        Ok(_) => {}
        Err(err) => {
            panic!("error creating directory {}", err);
        }
    };

    path.push("palestra.sqlite");

    Sqlite::create_database(
        format!(
            "sqlite:{}",
            path.to_str().expect("path should be something")
        )
        .as_str(),
    )
    .await
    .expect("failed to create database");

    let opts = SqliteConnectOptions::from_str(
        format!(
            "sqlite:{}",
            path.to_str().expect("path should be something")
        )
        .as_str(),
    )
    .expect("failed to create connection options")
    .journal_mode(SqliteJournalMode::Wal)
    .synchronous(SqliteSynchronous::Normal)
    .foreign_keys(true);

    let db = SqlitePool::connect_with(opts)
        .await
        .expect("failed to connect to database");

    sqlx::migrate!("./migrations").run(&db).await.unwrap();

    db
}
