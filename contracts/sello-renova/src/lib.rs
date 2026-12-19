#![no_std]
//! Sello Renova: la fundación habilita organizaciones con un sello
//! verificable on-chain antes de que puedan recibir donaciones en Tambó.
//!
//! Solo la cuenta administradora (la fundación) puede emitir o revocar
//! sellos. Las organizaciones se identifican con un `org_id` de tipo
//! `Symbol` (nunca datos personales: la cadena solo ve IDs).

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol};

#[contract]
pub struct SelloRenova;

/// Llaves de almacenamiento del contrato.
#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    /// Cuenta G... de la fundación administradora.
    Admin,
    /// Sello vigente de una organización.
    Sello(Symbol),
}

#[contractimpl]
impl SelloRenova {
    /// Inicializa el contrato con la cuenta administradora (la fundación).
    /// Debe invocarse una sola vez, desde la misma cuenta administradora.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("el sello renova ya fue inicializado");
        }
        admin.require_auth();
        env.storage().instance().set(&DataKey::Admin, &admin);
    }

    /// Aborta si quien invoca no es la fundación administradora.
    fn require_admin(env: &Env) {
        let admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("contrato sin inicializar");
        admin.require_auth();
    }
}
