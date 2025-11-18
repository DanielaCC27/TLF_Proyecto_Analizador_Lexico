const Categorias = Object.freeze({
    NUMERO_ENTERO: "Número entero",
    NUMERO_FLOTANTE: "Número decimal",
    IDENTIFICADORES: "Identificador",
    PALABRAS_RESERVADAS: "Palabras reservadas",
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
    COMENTARIO_MULTILINEA: "Comentario multilinea",
    IDENTIFICADOR_LARGO: "Longitud de identificador superior a 15",
    CARACTERES_INFINITOS: "Cadena de caracteres sin cerrar",
    COMENTARIO_INFINITO: "Comentarios de bloque sin cerrar"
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

const PalabrasReservadas = Object.freeze({
    CASE: "case",
    CLASS: "class",
    DATA: "data",
    DEFAULT: "default",
    DERIVING: "deriving",
    DO: "do",
    ELSE: "else",
    IF: "if",
    IMPORT: "import",
    MAIN: "main",
    IN: "in",
    INFIX: "infix",
    INFIXL: "infixl",
    INFIXR: "infixr",
    INSTANCE: "instance",
    LET: "let",
    MODULE: "module",
    NEWTYPE: "newtype",
    OF: "of",
    THEN: "then",
    TYPE: "type",
    WHERE: "where",
    PUTSTRLN: "putStrLn",
    INT: "Int",
    INTEGER: "Integer",
    FLOAT: "Float",
    DOUBLE: "Double",
    BOOL: "Bool",
    CHAR: "Char",
    STRING: "String",
    SHOW: "show"
})

const PalabrasReservadasArimeticos = Object.freeze({
    DIV: "div",
    MOD: "mod",
    QUOT: "quot",
    REM: "rem",
    NEGATE: "negate"
})

const PalabrasReservadasLogicos = Object.freeze({
    NOT: "not"
})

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
 * Automata para reconocer palabras reservadas
 * @param {*} texto 
 * @returns 
 */
function automataReservadas(texto){
    if(Object.values(PalabrasReservadas).includes(texto)){
        return true;
    }
    return false;
}

/**
 * Automata para reconocer palabras reservadas de operadores aritmeticos
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataReservadasAritmeticos(texto){
    if(Object.values(PalabrasReservadasArimeticos).includes(texto)){
        return true;
    }
    return false;
}

/**
 * Automata para reconocer palabras reservadas de operadores logicos
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataReservadasLogicos(texto){
    if(Object.values(PalabrasReservadasLogicos).includes(texto)){
        return true;
    }
    return false;
}

/**
 * Automata para reconocer cualquier otro tipo de caracter y que entre como identificador
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataTexto(posicion, caracter){
    if(
        !automataNumeroEnteroFlotante(posicion, caracter) 
        && !automataParentesis(posicion, caracter) 
        && !automataLlave(posicion, caracter)
        && !automataCorchete(posicion, caracter)
        && !automataSeparador(posicion, caracter) 
        && !automataOperadores(posicion, caracter) 
        && !automataCaracteres(posicion, caracter) 
        && !automataComentarioLinea(posicion, caracter) 
        && !automataComentarioMultilinea(posicion, caracter)
        && !(caracter == '-')
        && !(caracter == ':')
        && !(caracter == '<')
        && !(caracter == '>')
        && !(caracter == '=')
        && !(caracter == '/')
        && !(caracter == '&')
        && !(caracter == '|')
        && !(caracter === '\n' || caracter === ' ')
        && !(caracter == '{')
        && !(caracter == '}')
    ){
        return true;
    } else {
        if(categoriaActual == Categorias.IDENTIFICADORES){
            let lexemaArreglo = lexema.split(" ");

            for(let i = 0; i < lexemaArreglo.length; i++){
                if(automataReservadas(lexemaArreglo[i])){
                    agregarFilaTabla(lexemaArreglo[i], Categorias.PALABRAS_RESERVADAS, posicionInicial);
                } else if(automataReservadasAritmeticos(lexemaArreglo[i])){
                    agregarFilaTabla(lexemaArreglo[i], Categorias.OPERADORES_ARITMETICOS, posicionInicial);
                } else if(automataReservadasLogicos(lexemaArreglo[i])){
                    agregarFilaTabla(lexemaArreglo[i], Categorias.OPERADORES_LOGICOS, posicionInicial);
                } else {
                    if(lexemaArreglo[i].length > 15)
                        agregarFilaTabla(lexemaArreglo[i], Categorias.IDENTIFICADOR_LARGO, posicionInicial);
                    else 
                        agregarFilaTabla(lexemaArreglo[i], Categorias.IDENTIFICADORES, posicionInicial);
                }
            }

            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
        }
        return false;
    }
}

/**
 * Valida si el operador pertenece al conjunto de Aritmeticos
 * @param {*} caracter 
 * @returns 
 */
function validarOperadorAritmetico(caracter){
    if(caracter == '+'
        || (caracter == '-' && (caracterAnterior != '-' && caracterPosterior != '-' && caracterAnterior != '<' && caracterAnterior != '{' && caracterPosterior != '>')) 
        || (caracterAnterior != caracter && caracter == '*') 
        || (caracter == '/' && caracterPosterior != '=') 
        || (caracterAnterior == caracter && caracter == '*')
        || (caracter == '^')
    ){
        return true;
    }
    return false;
}

/**
 * Valida si el operador pertenece al conjunto de Comparacion
 * @param {*} caracter 
 * @returns 
 */
function validarOperadorComparacion(caracter){
    if((caracterAnterior == caracter && caracter == '=') 
        || (caracterAnterior == "/" && caracter == '=')
        || (((caracterAnterior == "<" && caracter == '=')) && caracterPosterior != '-')
        || (caracter == '<' && caracterPosterior != '=' && caracterPosterior != '-' && caracterAnterior != null)
        || (((caracterAnterior == ">" && caracter == '=')) && caracterAnterior != '-') 
        || (caracter == ">" && caracterPosterior != '=' && caracterAnterior != '-' && caracterAnterior != null) 
    ){
        return true;  
    }
    return false;
}

/**
 * Valida si el operador pertenece al conjunto de Logicos
 * @param {*} caracter 
 * @returns 
 */
function validarOperadorLogico(caracter){
    if((caracter == '&' && caracterAnterior == '&') || (caracter == '|' && caracterAnterior == '|'))
        return true;
    return false;
}

/**
 * Valida si el operador pertenece al conjunto de Aisgnacion
 * @param {*} caracter 
 * @returns 
 */
function validarOperadorAsignacion(caracter){
    if((caracter == '=' && caracterAnterior != '=' && caracterAnterior != '/' && caracterAnterior != '<' && caracterAnterior != '>' && caracterAnterior != null)
        || (caracter == "=" && caracterAnterior == null && caracterPosterior != "=")
        || (caracterAnterior == '<' && caracter == '-')
        || (caracterAnterior == '-' && caracter == '>')
        || (caracter == ":" && caracterAnterior == ":")
    ){
        return true;
    }
    return false;
}

/**
 * Automata para operadores
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataOperadores(posicion, caracter){
    if(Object.values(Operadores).includes(caracter) && (
            validarOperadorAritmetico(caracter) 
            || validarOperadorComparacion(caracter) 
            || validarOperadorLogico(caracter) 
            || validarOperadorAsignacion(caracter)
        ) 
    ){
        return true;
    } else {
        if(
            categoriaActual == Categorias.OPERADORES_ARITMETICOS || 
            categoriaActual == Categorias.OPERADORES_ASIGNACION || 
            categoriaActual == Categorias.OPERADORES_COMPARACION || 
            categoriaActual == Categorias.OPERADORES_LOGICOS
        ){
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
 * Automata para separadores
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
 * Automata para caracteres
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataCaracteres(posicion, caracter){
    if((caracter === "'" || caracter === '"') && categoriaActual != Categorias.CADENA_CARACTERES){
        return true;
    }
    return false;
}

/**
 * Si la categoria actual es caracteres, automata para caracteres de escape dentro de una de cadena de caracteres
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataEspaceCaracteres(caracter){
    if(caracter == 'a' && caracterAnterior === '\\')
        return true;
    if(caracter == 'b' && caracterAnterior === '\\')
        return true;
    if(caracter == 'f' && caracterAnterior === '\\')
        return true;
    if(caracter == 'n' && caracterAnterior === '\\')
        return true;
    if(caracter == 'r' && caracterAnterior === '\\')
        return true;
    if(caracter == 't' && caracterAnterior === '\\')
        return true;
    if(caracter == 'v' && caracterAnterior === '\\')
        return true;
    if(caracter == '\\' && caracterAnterior === '\\')
        return true;
    if(caracter == '"' && caracterAnterior === '\\')
        return true;
    if(caracter == "'" && caracterAnterior === '\\')
        return true;
    if(caracter == '&' && caracterAnterior === '\\')
        return true;

    return false;
}

/**
 * Automata para comentario de linea
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataComentarioLinea(posicion, caracter){
    if(caracter == '-' && caracterAnterior == '-' && caracterPosterior != '}')
        return true;
    return false;
}

/**
 * Automata para un bloque de comentario
 * @param {*} posicion 
 * @param {*} caracter 
 * @returns 
 */
function automataComentarioMultilinea(posicion, caracter){
    if((caracterAnterior == '{' && caracter == '-'))
        return true;
    return false;
}

/**
 * Asigna los valores al caracter anterior y posterior para que se pueda usar durante las validaciones
 * @param {*} posicion 
 * @param {*} texto 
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
 * Se implementan todos los automatas de forma recursiva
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
     * Implementación del automata operadores
     */
    while(automataOperadores(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        if(posicionInicial == null)
            posicionInicial = posicion;
        /**
         * 
         */
        if(validarOperadorAritmetico(texto.charAt(posicion))){
            lexema = lexema + texto.charAt(posicion);
            categoriaActual = Categorias.OPERADORES_ARITMETICOS;
            if(texto.charAt(posicion) != '*'){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            } else if(texto.charAt(posicion) == '*' && caracterPosterior != '*'){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            }
        }
        /**
         * 
         */
        if(validarOperadorComparacion(texto.charAt(posicion))){
            categoriaActual = Categorias.OPERADORES_COMPARACION;
            if(caracterAnterior == texto.charAt(posicion) && texto.charAt(posicion) == '='){
                lexema = lexema + caracterAnterior;
                posicionInicial--;
            }
            if(((caracterAnterior == "<" && texto.charAt(posicion) == '=')) && caracterPosterior != '-'){
                lexema = lexema + caracterAnterior;
                posicionInicial--;
            }
            if(((caracterAnterior == ">" && texto.charAt(posicion) == '=')) && caracterAnterior != '-') {
                lexema = lexema + caracterAnterior;
                posicionInicial--;
            }
            if(caracterAnterior == "/" && texto.charAt(posicion) == "="){
                lexema = lexema + caracterAnterior;
                posicionInicial--;
            }
            lexema = lexema + texto.charAt(posicion);
            if((texto.charAt(posicion) == '<' || texto.charAt(posicion) == '>') && caracterPosterior != "="){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            } else if(lexema.length >= 2){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            }
        }
        /**
         * 
         */
        if(validarOperadorLogico(texto.charAt(posicion))){
            lexema = lexema + caracterAnterior + texto.charAt(posicion);
            categoriaActual = Categorias.OPERADORES_LOGICOS;
            posicionInicial--;
            if(lexema.length >= 2){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            }
        }
        /**
         * 
         */
        if(validarOperadorAsignacion(texto.charAt(posicion))){
            categoriaActual = Categorias.OPERADORES_ASIGNACION;
            if ((caracterAnterior == '<' && texto.charAt(posicion) == '-') 
                || (caracterAnterior == '-' && texto.charAt(posicion) == '>')
                || (caracterAnterior == ":" && texto.charAt(posicion) == ':')
            ) {
                lexema = lexema + caracterAnterior;
                posicionInicial--;
            }
            lexema = lexema + texto.charAt(posicion);
            if((texto.charAt(posicion) == '=' && lexema.length >= 1) || (texto.charAt(posicion) != '=' && lexema.length >= 2)){
                agregarFilaTabla(lexema, categoriaActual, posicionInicial);
                lexema = "";
                categoriaActual = null;
                posicionInicial = null;
            }
        }
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * Implemetación del automata para caracteres
     */
    while(automataCaracteres(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA)
    ){
        categoriaActual = Categorias.CADENA_CARACTERES;
        cadenaCaracterInicio = texto.charAt(posicion);
        lexema = lexema + texto.charAt(posicion);
        if(posicionInicial == null)
            posicionInicial = posicion;
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * Implementación del automata para comentario de linea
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
     * Implementación del automata para bloque de comentarios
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
     * Implementación del automata de texto/defecto
     */
    while(automataTexto(posicion, texto.charAt(posicion)) && posicion < texto.length
        && !(categoriaActual == Categorias.COMENTARIO_LINEA || categoriaActual == Categorias.COMENTARIO_MULTILINEA || categoriaActual == Categorias.CADENA_CARACTERES)
    ){
        lexema = lexema + texto.charAt(posicion);
        categoriaActual = Categorias.IDENTIFICADORES;
        if(posicionInicial == null)
            posicionInicial = posicion;
        posicion++;
        asignarCaracterAnteriorPosterior(posicion, texto);
    }

    /**
     * En caso de que la categoria actual sea COMENTARIO_LINEA, concatenará todo hasta el siguiente salto de linea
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
     * En caso de que la categoria actual sea COMENTARIO_MULTILINEA, concatenará todo hasta el cierre del comentario de bloque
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

    /**
     * En caso de que la categoria actual sea CADENA_CARACTERES, concatenará todo hasta el cierre de la cadena de caracteres
     */
    while(categoriaActual == Categorias.CADENA_CARACTERES && posicion < texto.length){
        if(automataEspaceCaracteres(texto.charAt(posicion)))
            agregarFilaTabla((caracterAnterior + texto.charAt(posicion)), Categorias.ESCAPE_CARACTERES, posicion);
        
        if(texto.charAt(posicion) === cadenaCaracterInicio){
            lexema = lexema + texto.charAt(posicion);
            agregarFilaTabla(lexema, categoriaActual, posicionInicial);
            lexema = "";
            categoriaActual = null;
            posicionInicial = null;
            posicion++;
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
    const textAreaValor = textArea.value;
    loopRecursivo(0, textAreaValor);
    
    if(lexema != null){
        if(categoriaActual == Categorias.CADENA_CARACTERES){
            agregarFilaTabla(lexema, Categorias.CARACTERES_INFINITOS, posicionInicial);
        } else if(categoriaActual == Categorias.COMENTARIO_MULTILINEA){
            agregarFilaTabla(lexema, Categorias.COMENTARIO_INFINITO, posicionInicial);
        } else {
            categoriaActual == Categorias.COMENTARIO_INFINITO;
        }
    }
})