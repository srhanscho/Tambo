//! Pruebas del ciclo completo del Sello Renova:
//! emitir, verificar, revocar y rechazo de quien no es la fundación.
use sello_renova::{SelloRenova, SelloRenovaClient};
use soroban_sdk::{
    symbol_short,
    testutils::{Address as _, Events},
    Address, Env, Symbol,
};

/// Crea el entorno con el contrato inicializado como la fundación.
fn setup() -> (Env, Address, SelloRenovaClient<'static>) {
    let env = Env::default();
    env.mock_all_auths();
    let admin = Address::generate(&env);
    let contract_id = env.register(SelloRenova, ());
    let client = SelloRenovaClient::new(&env, &contract_id);
    client.initialize(&admin);
    (env, admin, client)
}

#[test]
fn test_emitir_habilita_verificacion() {
    let (env, _admin, client) = setup();
    let org: Symbol = symbol_short!("org1");
    assert!(!client.verificar(&org), "aún no debería tener sello");
    client.emitir(&org);
    // Los eventos consultados son los de la última invocación (emitir).
    let events = env.events().all();
    assert_eq!(events.events().len(), 1, "emitir debe publicar un evento");
    assert!(client.verificar(&org), "emitir debería habilitar el sello");
}

#[test]
fn test_verificar_desconocida_es_false() {
    let (_env, _admin, client) = setup();
    let otra: Symbol = symbol_short!("org99");
    assert!(!client.verificar(&otra));
}

#[test]
fn test_revocar_quita_el_sello() {
    let (env, _admin, client) = setup();
    let org: Symbol = symbol_short!("org2");
    client.emitir(&org);
    assert!(client.verificar(&org));
    client.revocar(&org);
    // Los eventos consultados son los de la última invocación (revocar).
    let events = env.events().all();
    assert_eq!(events.events().len(), 1, "revocar debe publicar un evento");
    assert!(!client.verificar(&org), "revocar debe quitar el sello");
}

#[test]
#[should_panic(expected = "el sello renova ya fue inicializado")]
fn test_initialize_no_admite_doble_inicializacion() {
    let env = Env::default();
    let admin = Address::generate(&env);
    let otro_admin = Address::generate(&env);
    let contract_id = env.register(SelloRenova, ());
    let client = SelloRenovaClient::new(&env, &contract_id);
    env.mock_all_auths();
    client.initialize(&admin);
    // Un segundo initialize debe abortar para no cambiar la administradora.
    client.initialize(&otro_admin);
}

#[test]
#[should_panic]
fn test_emitir_rechaza_cuenta_distinta_al_admin() {
    let env = Env::default();
    let admin = Address::generate(&env);
    let contract_id = env.register(SelloRenova, ());
    let client = SelloRenovaClient::new(&env, &contract_id);
    env.mock_all_auths();
    client.initialize(&admin);
    // Sin autorización de la fundación en la invocación, emitir debe fallar.
    env.mock_auths(&[]);
    client.emitir(&symbol_short!("org3"));
}

#[test]
#[should_panic]
fn test_revocar_rechaza_cuenta_distinta_al_admin() {
    let env = Env::default();
    let admin = Address::generate(&env);
    let contract_id = env.register(SelloRenova, ());
    let client = SelloRenovaClient::new(&env, &contract_id);
    env.mock_all_auths();
    client.initialize(&admin);
    client.emitir(&symbol_short!("org4"));
    // Solo la fundación puede revocar: sin su autorización debe fallar.
    env.mock_auths(&[]);
    client.revocar(&symbol_short!("org4"));
}
