#![no_std]
//! Sello Renova: la fundación habilita organizaciones con un sello
//! verificable on-chain antes de que puedan recibir donaciones en Tambó.
//!
//! Solo la cuenta administradora (la fundación) puede emitir o revocar
//! sellos. Las organizaciones se identifican con un `org_id` de tipo
//! `Symbol` (nunca datos personales: la cadena solo ve IDs).

use soroban_sdk::{
    contract, contractevent, contractimpl, contracttype, symbol_short, Address, Env, Symbol,
};

/// Evento del ciclo de vida del sello. `accion` es `emitido` o `revocado`
/// y `org_id` identifica a la organización (nunca datos personales).
#[contractevent(topics = ["sello"])]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct SelloCambio {
    #[topic]
    pub accion: Symbol,
    #[topic]
    pub org_id: Symbol,
}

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

    /// Emite el Sello Renova para una organización. Solo la fundación.
    /// Publica un evento `("sello", "emitido")` con el `org_id` para que
    /// el explorador de Stellar pueda mostrar la habilitación.
    pub fn emitir(env: Env, org_id: Symbol) {
        Self::require_admin(&env);
        env.storage()
            .persistent()
            .set(&DataKey::Sello(org_id.clone()), &true);
        SelloCambio {
            accion: symbol_short!("emitido"),
            org_id: org_id.clone(),
        }
        .publish(&env);
    }

    /// Revoca el sello de una organización. Solo la fundación.
    /// Publica un evento `("sello", "revocado")` para el explorador.
    pub fn revocar(env: Env, org_id: Symbol) {
        Self::require_admin(&env);
        env.storage()
            .persistent()
            .remove(&DataKey::Sello(org_id.clone()));
        SelloCambio {
            accion: symbol_short!("revocado"),
            org_id: org_id.clone(),
        }
        .publish(&env);
    }

    /// Consulta si la organización tiene el sello vigente.
    /// Devuelve `false` cuando nunca se emitió o fue revocado.
    pub fn verificar(env: Env, org_id: Symbol) -> bool {
        env.storage()
            .persistent()
            .get(&DataKey::Sello(org_id))
            .unwrap_or(false)
    }
}
