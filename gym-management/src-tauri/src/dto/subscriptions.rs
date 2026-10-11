use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use specta::Type;
use sqlx::FromRow;

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct SubscriptionDTO {
    pub id: u32,
    pub customer_id: u32,
    pub title: String,
    pub subscription_type_id: u32,
    pub start: Option<NaiveDate>,
    pub end: Option<NaiveDate>,
    pub price: Option<f64>,
    pub paid: Option<f64>,
    pub days: Option<String>,
    pub offer_name: Option<String>,
    pub skip_july_option: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct CreateSubscriptionDTO {
    pub customer_id: u32,
    pub subscription_type_id: u32,
    pub start: Option<NaiveDate>,
    pub end: Option<NaiveDate>,
    pub price: Option<f64>,
    pub paid: Option<f64>,
    pub days: Option<String>,
    pub offer_name: Option<String>,
    pub skip_july_option: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct EditSubscriptionDTO {
    pub id: u32,
    pub start: Option<NaiveDate>,
    pub end: Option<NaiveDate>,
    pub price: Option<f64>,
    pub paid: Option<f64>,
    pub days: Option<String>,
    pub offer_name: Option<String>,
    pub skip_july_option: bool,
}

#[derive(Serialize, Deserialize, Type)]
pub struct SubscriptionTypeDTO {
    pub id: u32,
    pub title: String,
    pub can_have_days: bool,
}
