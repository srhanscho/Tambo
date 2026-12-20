export const CLAVE_TEMA = "tambo-tema";

/** Script en línea para el <head>: aplica el tema guardado antes de pintar y evita el destello. */
export const SCRIPT_TEMA = `try{var t=localStorage.getItem("${CLAVE_TEMA}");if(t==="claro"||t==="oscuro")document.documentElement.dataset.tema=t}catch(e){}`;
