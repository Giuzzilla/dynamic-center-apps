use serde::{Deserialize, Serialize};
use specta::Type;

#[derive(Serialize, Deserialize, Type)]
pub struct GadgetTypeDTO {
    pub id: u32,
    pub name: String,
}
