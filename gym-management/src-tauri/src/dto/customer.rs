use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use specta::Type;
use sqlx::FromRow;

use super::subscriptions::SubscriptionDTO;

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct CustomerNoteDTO {
    pub id: Option<u32>,
    pub customer_id: u32,
    pub note: String,
    // pub created_at: NaiveDateTime,
}

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct CustomerDTO {
    pub id: u32,
    pub first_name: String,
    pub last_name: String,
    pub fiscal_code: Option<String>,
    pub medical_certificate_valid_until: Option<NaiveDate>,
}

#[derive(Serialize, Deserialize, Type)]
pub struct CustomerWithSubscriptionsDTO {
    pub customer: CustomerDTO,
    pub subscriptions: Vec<SubscriptionDTO>,
}

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct CreateCustomerDTO {
    pub first_name: String,
    pub last_name: String,
    pub fiscal_code: Option<String>,
}
