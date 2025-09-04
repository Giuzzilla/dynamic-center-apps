use chrono::{NaiveDate, NaiveDateTime};
use serde::{Deserialize, Serialize};
use specta::Type;
use sqlx::FromRow;

use super::gadgets::GadgetTypeDTO;
use super::subscriptions::SubscriptionDTO;

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct CustomerNoteDTO {
    pub id: u32,
    pub customer_id: u32,
    pub note: String,
    pub created_at: NaiveDateTime,
}

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct CustomerDTO {
    pub id: u32,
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
    pub hidden: bool,
    pub gym_program_number: Option<String>,
    pub rules_and_privacy_accepted: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct CreateCustomerDTO {
    pub first_name: String,
    pub last_name: String,
    pub fiscal_code: String,
    pub nickname: Option<String>,
    pub email: Option<String>,
    pub phone_number: Option<String>,
    pub registered_on: NaiveDate,
    pub address: String,
    pub postal_code: String,
    pub city: String,
    pub birth_date: NaiveDate,
    pub hidden: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct EditCustomerDTO {
    pub id: u32,
    pub first_name: String,
    pub last_name: String,
    pub fiscal_code: Option<String>,
    pub email: Option<String>,
    pub phone_number: Option<String>,
    pub nickname: Option<String>,
    pub registered_on: Option<NaiveDate>,
    pub address: Option<String>,
    pub postal_code: Option<String>,
    pub city: Option<String>,
    pub birth_date: Option<NaiveDate>,
    pub hidden: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct CustomerWithSubscriptionsDTO {
    pub customer: CustomerDTO,
    pub subscriptions: Vec<SubscriptionDTO>,
}
