use chrono::{NaiveDate, NaiveDateTime};
use serde::{Deserialize, Serialize};

use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Customer {
    pub id: Option<i64>,
    pub first_name: String,
    pub last_name: String,
    pub nickname: Option<String>,
    pub birth_date: Option<NaiveDate>,
    pub email: Option<String>,
    pub phone_number: Option<String>,
    pub fiscal_code: Option<String>,
    pub address: Option<String>,
    pub postal_code: Option<String>,
    pub city: Option<String>,
    pub registered_on: Option<NaiveDate>,
    pub medical_certificate_valid_until: Option<NaiveDate>,
    pub created_at: NaiveDateTime,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct CustomerNote {
    pub id: Option<i64>,
    pub customer_id: i64,
    pub note: String,
    pub created_at: NaiveDateTime,
}
