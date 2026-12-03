// Modelos de dominio compartidos (JSDoc typedefs) — CoeIA

/**
 * @typedef {Object} KpiRecord
 * @property {string} dimension
 * @property {string} nombre        Obligatorio
 * @property {string} formula
 * @property {string} lineaBase     Obligatorio
 * @property {string} meta          Obligatorio
 * @property {string} unidad
 * @property {string} fuente        Obligatorio
 * @property {string} frecuencia
 * @property {string} responsable
 */

/**
 * @typedef {Object} TipoInformacionRecord
 * @property {string} tipo
 * @property {string} descripcionDatos
 * @property {string} fuenteDatos
 * @property {string} duenoInformacion
 * @property {string} disponibilidad
 * @property {string} calidadPercibida
 * @property {string} periodoHistorico
 * @property {string} volumenEstimado
 * @property {string} frecuenciaActualizacion
 * @property {{datosPersonales:string, datosSensibles:string, datosBancosComerciosAliados:string,
 *   requiereAnonimizacion:string, requiereEnmascaramiento:string, requiereAutorizacionEspecial:string}} clasificacionTratamiento  Sí | No | N/A
 * @property {string} clasificacionInformacion
 * @property {string} riesgoDesactualizados
 * @property {string} usoIa
 * @property {string} controlesSeguridad
 * @property {string} observaciones
 */

/**
 * Ficha de Caso de Uso de IA v1.0.1 (ver src/schemas/businessUseCaseSchema.js).
 * Solo se listan las claves nuevas o cambiadas; el resto son strings (campos de texto/select).
 * @typedef {Object} BusinessUseCaseForm
 * @property {"1.0.1"} schemaVersion
 * @property {string} procesoImpactado      Proceso | Producto | Servicio | Sistema | Canal | Función
 * @property {Object<string, Object<string,string>>} detalleElemento  Campos del elemento elegido (en el envío, solo el tipo elegido)
 * @property {string[]} usuariosBeneficiados
 * @property {string[]} impactoActual
 * @property {string[]} objetivosSecundarios
 * @property {TipoInformacionRecord[]} tiposInformacion
 * @property {KpiRecord[]} kpis
 * @property {string} valorEconomicoCop     Número limpio (sin formato), p.ej. "1500000.5"
 * @property {Object<string, {nivel:string, descripcion:string, control:string}>} matrizRiesgos
 * @property {string} riesgoTotal           Calculado: MAX de la matriz o "No calculado"
 * @property {Object<string, "Sí"|"No"|"">} aprobaciones  7 revisiones/aprobaciones
 * @property {Object<string,string>} [legado]  Valores antiguos no reconocidos por los catálogos
 */

/**
 * @typedef {Object} TechnicalInitiativeForm
 * @property {string} requesterName    Nombre del solicitante
 * @property {string} team             Equipo tecnico
 * @property {string} email            Correo del solicitante
 * @property {string} platform         Plataforma / tecnologia solicitada
 * @property {string} useCase          Descripcion del caso de uso
 * @property {string} integrationNeeds Necesidades de integracion
 */

/**
 * @typedef {Object} SubmissionResult
 * @property {string} submissionId
 * @property {"business"|"technical"} type
 * @property {string} createdAt
 */

/**
 * @typedef {Object} FAQ
 * @property {string} id
 * @property {string} category
 * @property {string} question
 * @property {string} answer
 * @property {number} order
 */

/**
 * @typedef {Object} FAQCategory
 * @property {string} category
 * @property {FAQ[]} items
 */

/**
 * @typedef {Object} Agent
 * @property {string} name
 * @property {string} category
 * @property {string} description
 * @property {string} allowedUsage
 */

export {};
