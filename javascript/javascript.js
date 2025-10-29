const Categorias = Object.freeze({
    NUMERO_ENTERO: "Número entero",
    NUMERO_FLOTANTE: "Número decimal",
    IDENTIFICADORES: "Identificador",
    PALABRAS_RESERVADAS: "Palabras reservedas",
    OPERADORES_ARITMETICOS: "Operadores aritméticos",
    OPERADORES_COMPARACION: "Operadores de comparación",
    OPERADORES_LOGICOS: "Operadores lógicos",
    OPERADORES_ASIGNACION: "Operadores de asignación",
    PARENTESIS_APERTURA: "Parentesis de apertura",
    PARENTESIS_CIERRE: "Parentesis de cierre",
    LLAVE_APERTURA: "Llave de apertura",
    LLAVE_CIERRE: "Llave de cierre",
    CORCHETE_APERTURA: "Corchete de apertura",
    CORCHETE_CIERRE: "Corchete de cierre",
    SEPARADOR: "Separador",
    CADENA_CARACTERES: "Cadena de caracteres",
    ESCAPE_CARACTERES: "Escape de caracteres",
    COMENTARIO_LINEA: "Comentario de una linea",
    COMENTARIO_MULTILINEA: "Comentario multilinea"
});

const Operadores = Object.freeze({
    SUMA: "+",
    RESTA: "-",
    MULTIPLICACION: "*",
    DIVISION: "/",
    POTENCIA: "^",
    IGUAL: "=",
    MENOR_QUE: "<",
    MAYOR_QUE: ">",
    AND: "&",
    OR: "|",
    DOS_PUNTOS: ":"
});

/**
 * Objetos que hacen parte del dominio de la página
 */
const textArea = document.getElementById("textArea");
const tablaTokens = document.getElementById("tablaTokens");

/**
 * Variables importantes para la lógica
 */
let caracterAnterior = null;
let caracterPosterior = null;
let lexema = "";
let categoriaActual = null;
let posicionInicial = null;
let falsoPositivo = false;
let cadenaCaracterInicio = null;

/**
 * Función que agregará una nueva fila a la tabla con base en la 
 * información suministrada por las funciones
 * @param {*} lexema 
 * @param {*} categoria 
 * @param {*} posicion 
 */
function agregarFilaTabla(lexema, categoria, posicion){
    const nuevaFila = tablaTokens.insertRow();
    const columnaLexema = nuevaFila.insertCell(0);
    const columnaCategoria = nuevaFila.insertCell(1);
    const columnaPosicion = nuevaFila.insertCell(2);
    columnaLexema.textContent = lexema;
    columnaCategoria.textContent = categoria;
    columnaPosicion.textContent = posicion;
}

/**
 * Automata para numeros enteros
 * @param {*} caracter 
 * @returns 
 */
function automataNumeroEntero(caracter){
    if( (caracter == 0) || (caracter == 1) || (caracter == 2) || (caracter == 3) 
        || (caracter == 4) || (caracter == 5) || (caracter == 6) || (caracter == 7) 
        || (caracter == 8) || (caracter == 9) ){
        return true;
    }
    return false;
}

/**
 * Automata para numeros enteros o flotantes
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataNumeroEnteroFlotante(posicion, caracter){
    if(caracter === '\n' || caracter === ' '){
        return false;
    } else if(automataNumeroEntero(caracter)){
        return true;
    } else if(caracter == '.' && automataNumeroEntero(caracterAnterior) && automataNumeroEntero(caracterPosterior)){
        return true;
    } else {
        if(categoriaActual == Categorias.NUMERO_ENTERO || categoriaActual == Categorias.NUMERO_FLOTANTE){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * Automata para parentesis de apertura o cierre
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataParentesis(posicion, caracter){
    if(caracter == "(" || caracter == ")"){
        return true;
    } else {
        if(categoriaActual == Categorias.PARENTESIS_APERTURA || categoriaActual == Categorias.PARENTESIS_CIERRE){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * Automata para llave de apertura o cierre
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataLlave(posicion, caracter){
    if((caracter == "{" && caracterPosterior != '-') || (caracterAnterior != '-' && caracter == "}")){
        return true;
    } else {
        if(categoriaActual == Categorias.LLAVE_APERTURA || categoriaActual == Categorias.LLAVE_CIERRE){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * Automata para corchete de apertura o cierre
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataCorchete(posicion, caracter){
    if(caracter == '[' || caracter == ']'){
        return true;
    } else {
        if(categoriaActual == Categorias.CORCHETE_APERTURA || categoriaActual == Categorias.CORCHETE_CIERRE){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * 
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataSeparador(posicion, caracter){
    if(caracter == ","){
        return true;
    } else {
        if(categoriaActual == Categorias.SEPARADOR){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * 
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataComentarioLinea(posicion, caracter){
    if(caracter == '-' && caracterAnterior == '-' && caracterPosterior != '}')
        return true;
    return false;
}

function automataComentarioMultilinea(posicion, caracter){
    if((caracterAnterior == '{' && caracter == '-'))
        return true;
    return false;
}

/**
 * 
 */
function asignarCaracterAnteriorPosterior(posicion, texto){
    /**
     * Se asigna caracter anterior solo en caso que haya un valor anterior valido
     */
    if(posicion > 0)
        caracterAnterior = texto.charAt(posicion - 1);
    /**
     * Se asigna caracter posterior solo en caso que haya un valor posterior valido
     */
    if((posicion + 1) < texto.length)
        caracterPosterior = texto.charAt(posicion + 1);
}

/**
 * 
 * @param {*} posicion 
 * @param {*} texto 
 * @returns 
 */
function implementarAutomatas(posicion, texto){
    /**
     * Implementación de automata para numeros enteros/flotantes
     */
    while(automataNumeroEnteroFlotante(posicion, texto.charAt(posicion)) && posicion < texto.length 
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        if(automataNumeroEntero(texto.charAt(posicion))){
            categoriaActual = categoriaActual != Categorias.NUMERO_FLOTANTE ? Categorias.NUMERO_ENTERO : Categorias.NUMERO_FLOTANTE;
            lexema = lexema + texto.charAt(posicion);
            if(posicionInicial == null)
                posicionInicial = posicion;
        } else if(texto.charAt(posicion) == '.' && automataNumeroEntero(caracterAnterior) && automataNumeroEntero(caracterPosterior)){
            categoriaActual = Categorias.NUMERO_FLOTANTE;
            lexema = lexema + texto.charAt(posicion);
            if(posicionInicial == null)
                posicionInicial = posicion;
        }
        posicion++; 
        asignarCaracterAnteriorPosterior(posicion, texto);
    }
    
    /**
     * Implementación de automata para paretensis de apertura/cierre
     */
    while(automataParentesis(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = texto.charAt(posicion) == "(" ? Categorias.PARENTESIS_APERTURA : Categorias.PARENTESIS_CIERRE;
        lexema = lexema + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        /**
         * 
         */
        agregarFilaTabla(lexema, categoriaActual, posicionInicial);
        lexema = "";
        categoriaActual = null;
        posicionInicial = null;
        /**
         * 
         */
        posicion++; 
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * Implementación de automata para llaves de apertura/cierre
     */
    while(automataLlave(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = texto.charAt(posicion) == '{' ? Categorias.LLAVE_APERTURA : categoriaActual = Categorias.LLAVE_CIERRE;
        lexema = lexema + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        /**
         * 
         */
        agregarFilaTabla(lexema, categoriaActual, posicionInicial);
        lexema = "";
        categoriaActual = null;
        posicionInicial = null;
        /**
         * 
         */
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * Implementación de automata para llaves de apertura/cierre
     */
    while(automataCorchete(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = texto.charAt(posicion) == '[' ? Categorias.CORCHETE_APERTURA : categoriaActual = Categorias.CORCHETE_CIERRE;
        lexema = lexema + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        /**
         * 
         */
        agregarFilaTabla(lexema, categoriaActual, posicionInicial);
        lexema = "";
        categoriaActual = null;
        posicionInicial = null;
        /**
         * 
         */
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * Implementación de automata para separador
     */
    while(automataSeparador(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = Categorias.SEPARADOR;
        lexema = lexema + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        /**
         * 
         */
        agregarFilaTabla(lexema, categoriaActual, posicionInicial);
        lexema = "";
        categoriaActual = null;
        posicionInicial = null;
        /**
         * 
         */
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * 
     */
    while(automataComentarioLinea(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = Categorias.COMENTARIO_LINEA;
        lexema = lexema + caracterAnterior + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * 
     */
    while(automataComentarioMultilinea(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        categoriaActual = Categorias.COMENTARIO_MULTILINEA;
        lexema = lexema + caracterAnterior + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * 
     */
    while(categoriaActual == Categorias.COMENTARIO_LINEA && posicion < texto.length){
        if(texto.charAt((posicion)) === '\n'){
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
            break;
        }
        if(!(texto.charAt((posicion)) === '\n'))
            lexema = lexema + texto.charAt(posicion);
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * 
    */
    while(categoriaActual == Categorias.COMENTARIO_MULTILINEA && posicion < texto.length){
        if(texto.charAt(posicion) == '}' && caracterAnterior == '-'){
            lexema = lexema + texto.charAt(posicion);
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
            break;
        }
        lexema = lexema + texto.charAt(posicion);
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    return posicion;
}


/**
 * Función para recorrer de forma recursiva la cadena de caracteres
 */
function loopRecursivo(posicion, texto){
    if(!(posicion < texto.length)){
        return false;
    } else {
        asignarCaracterAnteriorPosterior(posicion, texto);
        let posicionTemp = implementarAutomatas(posicion, texto);
        if(posicion < posicionTemp){
            posicion = posicionTemp;
        } else {
            posicion++;
        }
        loopRecursivo(posicion, texto);
    }
}

document.getElementById("btnAnalizar").addEventListener("click", function(){
    const textAreaValor = textArea.value.split(" ").join("");
    loopRecursivo(0, textAreaValor);
    if(lexema != null)
        agregarFilaTabla(lexema, categoriaActual, posicionInicial);
})