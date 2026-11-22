use std::{
    collections::{HashMap, HashSet},
    fs, io,
    path::{Path, PathBuf},
};

use sqlx::{Pool, Sqlite};

pub async fn migrate_customer_images(images_dir: &Path, db: &Pool<Sqlite>) -> Result<(), String> {
    if !images_dir.is_dir() {
        return Ok(());
    }

    let customers = sqlx::query!("SELECT id, first_name, last_name, fiscal_code FROM customers")
        .fetch_all(db)
        .await
        .map_err(|e| e.to_string())?;

    let customer_ids: HashSet<String> = customers.iter().map(|c| c.id.to_string()).collect();
    let mut owners: HashMap<String, Vec<i64>> = HashMap::new();

    for customer in customers {
        let legacy_name = match customer.fiscal_code.filter(|code| !code.is_empty()) {
            Some(fiscal_code) => fiscal_code,
            None => format!("{}_{}", customer.first_name, customer.last_name),
        };
        owners
            .entry(legacy_name.to_lowercase())
            .or_default()
            .push(customer.id);
    }

    let entries = fs::read_dir(images_dir)
        .and_then(|entries| entries.collect::<Result<Vec<_>, _>>())
        .map_err(|e| e.to_string())?;

    for entry in entries {
        let file_name = entry.file_name();
        let Some(name) = file_name.to_str() else {
            continue;
        };

        if customer_ids.contains(name) || !entry.path().is_file() {
            continue;
        }

        let Some(ids) = owners.get(&name.to_lowercase()) else {
            continue;
        };

        let targets: Vec<PathBuf> = ids
            .iter()
            .map(|id| images_dir.join(id.to_string()))
            .filter(|target| !target.exists())
            .collect();

        if let Err(e) = move_image(&entry.path(), &targets) {
            eprintln!("Fallito nel migrare la foto dei clienti {ids:?}: {e}");
        }
    }

    Ok(())
}

fn move_image(source: &Path, targets: &[PathBuf]) -> io::Result<()> {
    let Some((last, rest)) = targets.split_last() else {
        return Ok(());
    };

    for target in rest {
        let partial = target.with_extension("migrating");
        fs::copy(source, &partial)?;
        fs::rename(&partial, target)?;
    }

    fs::rename(source, last)
}
