use chrono::{NaiveDate, NaiveDateTime};
use dbase::FieldValue::{Character, Date};
use itertools::Itertools;
use sqlx::{Pool, Sqlite};

#[derive(Default, Debug)]
struct PartialCustomer {
    first_name: Option<String>,
    last_name: Option<String>,
    birth_date: Option<NaiveDate>,
    phone_number: Option<String>,
    fiscal_code: Option<String>,
    street: Option<String>,
    street_number: Option<String>,
    postal_code: Option<u16>,
    city: Option<String>,
    registered_on: Option<NaiveDate>,
    medical_certificate_valid_until: Option<NaiveDate>,
    hidden: bool,
}

#[derive(Default, Debug)]
struct PartialCustomerNote {
    note: String,
    created_at: NaiveDateTime,
}

#[derive(Default, Debug)]
struct PartialGymSubscription {
    expiration_date: Option<NaiveDate>,
}

pub async fn import_dbf_file(
    file_path: &str,
    db: &Pool<Sqlite>,
) -> Result<(), Box<dyn std::error::Error>> {
    let mut reader = dbase::Reader::from_path(file_path)?;

    for record_result in reader.iter_records() {
        let record = record_result?;
        let mut customer_data = PartialCustomer::default();
        let mut customer_notes = Vec::new();

        let mut subscription_data = PartialGymSubscription::default();

        println!("------------------------------");
        println!("record: {record:?}");
        for (name, value) in record {
            match (name.as_str(), value) {
                ("NOME", Character(first_name)) => customer_data.first_name = first_name,
                ("COGNOME", Character(last_name)) => customer_data.last_name = last_name,
                ("NASCITA", Date(Some(birth_date))) => {
                    customer_data.birth_date = Some(
                        NaiveDate::from_ymd_opt(
                            if birth_date.year() < 1925 {
                                (birth_date.year() + 100).try_into().unwrap()
                            } else {
                                birth_date.year().try_into().unwrap()
                            },
                            birth_date.month(),
                            birth_date.day(),
                        )
                        .expect("Invalid date"),
                    )
                }
                ("TELEFONO", Character(phone_number)) => customer_data.phone_number = phone_number,
                ("CODICEFISC", Character(fiscal_code)) => customer_data.fiscal_code = fiscal_code,
                ("VIA", Character(street)) => customer_data.street = street,
                ("CIVICO", Character(street_number)) => customer_data.street_number = street_number,
                ("CAP", Character(Some(postal_code))) => {
                    customer_data.postal_code = postal_code.parse::<u16>().ok()
                }
                ("COMUNE", Character(city)) => customer_data.city = city,
                ("ISCRITTO", Date(Some(registered_on))) => {
                    customer_data.registered_on = Some(
                        NaiveDate::from_ymd_opt(
                            if registered_on.year() <= 1925 {
                                (registered_on.year() + 100).try_into().unwrap()
                            } else {
                                registered_on.year().try_into().unwrap()
                            },
                            registered_on.month(),
                            registered_on.day(),
                        )
                        .expect("Invalid date"),
                    )
                }
                ("SCADENZA", Date(Some(expiration_date))) => {
                    subscription_data.expiration_date = Some(
                        NaiveDate::from_ymd_opt(
                            if expiration_date.year() <= 1990 {
                                (expiration_date.year() + 100).try_into().unwrap()
                            } else {
                                expiration_date.year().try_into().unwrap()
                            },
                            expiration_date.month(),
                            expiration_date.day(),
                        )
                        .expect("Invalid date"),
                    )
                }
                ("SCADCER", Date(Some(medical_certificate_valid_until))) => {
                    customer_data.medical_certificate_valid_until = Some(
                        NaiveDate::from_ymd_opt(
                            if medical_certificate_valid_until.year() <= 1990 {
                                (medical_certificate_valid_until.year() + 100)
                                    .try_into()
                                    .unwrap()
                            } else {
                                medical_certificate_valid_until.year().try_into().unwrap()
                            },
                            medical_certificate_valid_until.month(),
                            medical_certificate_valid_until.day(),
                        )
                        .expect("Invalid date"),
                    )
                }
                ("FAT", Character(Some(chr))) => {
                    customer_data.hidden = chr == "A";
                }
                ("NOTE", Character(Some(note))) => {
                    let note_record = PartialCustomerNote {
                        note: note.clone(),
                        created_at: chrono::Local::now().naive_utc(),
                    };
                    customer_notes.push(note_record);
                }
                ("NOTE2", Character(Some(note))) => {
                    let note_record = PartialCustomerNote {
                        note: note.clone(),
                        created_at: chrono::Local::now().naive_utc(),
                    };
                    customer_notes.push(note_record);
                }
                _ => {}
            }
        }

        println!("customer_data: {customer_data:?}");
        println!("customer_notes: {customer_notes:?}");

        if customer_data.first_name.is_none() || customer_data.last_name.is_none() {
            println!("Skipping record due to missing required fields");
            continue;
        }

        let first_name = customer_data
            .first_name
            .expect("First name is required")
            .clone()
            .split_whitespace()
            .map(|s| {
                let mut chrs = s.chars();
                chrs.next()
                    .and_then(|c| c.to_uppercase().next())
                    .map(|c| c.to_string() + &chrs.as_str().to_lowercase())
                    .expect("Failed to capitalize first letter")
            })
            .join(" ");

        let last_name = customer_data
            .last_name
            .expect("Last name is required")
            .clone()
            .split_whitespace()
            .map(|s| {
                let mut chrs = s.chars();
                chrs.next()
                    .and_then(|c| c.to_uppercase().next())
                    .map(|c| c.to_string() + &chrs.as_str().to_lowercase())
                    .expect("Failed to capitalize first letter")
            })
            .join(" ");

        let address = format!(
            "{} {}",
            customer_data.street.clone().unwrap_or_default(),
            customer_data.street_number.clone().unwrap_or_default()
        );

        sqlx::query!(
            "INSERT INTO customers (first_name, last_name, birth_date, phone_number, fiscal_code, address, postal_code, city, registered_on, medical_certificate_valid_until, hidden) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            first_name,
            last_name,
            customer_data.birth_date,
            customer_data.phone_number,
            customer_data.fiscal_code,
            address,
            customer_data.postal_code,
            customer_data.city,
            customer_data.registered_on,
            customer_data.medical_certificate_valid_until,
            customer_data.hidden
        )
        .execute(db)
        .await?;

        let customer_id = sqlx::query!(
            "SELECT id FROM customers WHERE first_name = ? AND last_name = ?",
            first_name,
            last_name
        )
        .fetch_one(db)
        .await?;

        if let Some(expiration_date) = subscription_data.expiration_date {
            sqlx::query!(
                "INSERT INTO subscriptions (subscription_type_id, customer_id, end)
            VALUES (?, ?, ?)",
                1, // Assuming a default subscription type ID of 1
                customer_id.id,
                expiration_date
            )
            .execute(db)
            .await?;
        }

        for note_record in customer_notes.iter() {
            sqlx::query!(
                "INSERT INTO customer_notes (customer_id, note, created_at) VALUES (?, ?, ?)",
                customer_id.id,
                note_record.note,
                note_record.created_at
            )
            .execute(db)
            .await?;
        }
    }
    Ok(())
}
