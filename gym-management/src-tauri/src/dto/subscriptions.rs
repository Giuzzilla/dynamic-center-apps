use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use specta::Type;
use sqlx::FromRow;

#[derive(Serialize, Deserialize, Type, FromRow)]
pub struct SubscriptionDTO {
    pub id: u32,
    pub title: String,
    pub start: Option<NaiveDate>,
    pub end: Option<NaiveDate>,
    pub price: Option<f64>,
    pub paid: Option<f64>,
}
