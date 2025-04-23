use chrono::{NaiveDate, NaiveDateTime};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Customer {
    pub id: i64,
    pub first_name: String,
    pub last_name: String,
    pub nickname: Option<String>,
    pub birth_date: NaiveDate,
    pub email: Option<String>,
    pub phone_number: Option<String>,
    pub fiscal_code: String,
    pub address: String,
    pub postal_code: String,
    pub city: String,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct CustomerNote {
    pub id: i64,
    pub customer_id: i64,
    pub note: String,
    pub created_at: NaiveDateTime,
}
