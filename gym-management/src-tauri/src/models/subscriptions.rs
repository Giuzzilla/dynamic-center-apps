use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

use sqlx::FromRow;

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct Subscription {
    pub id: Option<i64>,
    pub subscription_type_id: i64,
    pub customer_id: i64,
    pub start: Option<NaiveDate>,
    pub end: Option<NaiveDate>,
    pub price: Option<f64>,
    pub paid: Option<f64>,
}

#[derive(Debug, Serialize, Deserialize, FromRow)]
pub struct SubscriptionType {
    pub id: Option<i64>,
    pub title: String,
}
