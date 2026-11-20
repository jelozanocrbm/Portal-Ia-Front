// Esquema declarativo del formulario Ficha de Caso de Uso de IA (Redeban) v1.0.1.
// Modela las 9 secciones (campos, preguntas y opciones). El componente lo renderiza dinámicamente.
// Los catálogos viven en ./catalogs.js (no repetir arrays aquí).
//
// Tipos de campo soportados:
//   text | email | number | date | textarea | select | radio | currency | checkbox-group
//   string-list (colección de textos) | record-list (colección de registros, ver itemFields)
//   impacted-element (select + bloque dinámico) | readonly-computed (solo lectura)
//   risk-matrix | approval-table
// col: ancho en una grilla de 12 columnas (12, 8, 6, 4, 3)
// help: texto de ayuda visible bajo el campo.

import {
  ESTADOS, GRUPOS_CELULA, CONFIDENCIALIDAD, ELEMENTOS_IMPACTADOS, FRECUENCIA_PROBLEMA,
  USUARIOS_BENEFICIADOS, IMPACTO_ACTUAL, CRITICIDAD_ACTUAL, CONSECUENCIA_NO_RESOLVER,
  RESULTADO_ESPERADO, NIVEL_AUTONOMIA, SI_NO, CANAL_USO, FRECUENCIA_USO, EXPLICABILIDAD,
  TOLERANCIA_ERROR, TIPOS_INFORMACION, DISPONIBILIDAD_DATOS, CALIDAD_DATOS,
  FRECUENCIA_ACTUALIZACION, SI_NO_NA, CLASIFICACION_INFO, RIESGO_DESACTUALIZADOS,
  DATOS_SUFICIENTES, TIPO_VALOR, HORIZONTE_VALOR, RISK_LEVELS, KPI_DIMENSIONES,
  KPI_UNIDADES, KPI_FRECUENCIAS
} from "./catalogs";

// Versión del esquema/payload.
export const SCHEMA_VERSION = "1.0.1";

// Niveles de riesgo de la matriz (sección 7).
export const riskLevels = RISK_LEVELS;

// Tipos de riesgo de la matriz (sección 7).
export const riskTypes = [
  "Privacidad de datos",
  "Seguridad de información",
  "Riesgo operacional",
  "Riesgo regulatorio",
  "Riesgo reputacional",
  "Riesgo de sesgo",
  "Riesgo de error del modelo",
  "Riesgo de alucinación",
  "Riesgo de proveedor",
  "Riesgo de dependencia tecnológica",
  "Riesgo de automatización indebida"
];

// Filas de la tabla de revisiones y aprobaciones (sección 7), cada una radio Sí / No.
// El nivel de riesgo total preliminar ya no es una fila editable: se calcula (campo riesgoTotal).
export const approvalItems = [
  "Requiere revisión de Seguridad",
  "Requiere revisión de Cumplimiento",
  "Requiere revisión Jurídica",
  "Requiere revisión de Arquitectura",
  "Requiere aprobación del Comité Técnico de IA",
  "Requiere aprobación del Comité Ejecutivo de IA",
  "Requiere supervisión humana obligatoria"
];

// Campos de cada registro de "Detalle de tipos de información" (sección 5).
// parent: el valor se guarda dentro de un sub-objeto del registro.
export const tipoInformacionItemFields = [
  { name: "tipo", label: "Tipo de información", type: "select", options: TIPOS_INFORMACION, col: 6 },
  { name: "descripcionDatos", label: "Descripción de los datos", type: "textarea", col: 6 },
  { name: "fuenteDatos", label: "Fuente de datos", type: "textarea", col: 6 },
  { name: "duenoInformacion", label: "Dueño de la información", type: "text", col: 6 },
  { name: "disponibilidad", label: "Disponibilidad", type: "select", options: DISPONIBILIDAD_DATOS, col: 6 },
  { name: "calidadPercibida", label: "Calidad percibida", type: "select", options: CALIDAD_DATOS, col: 6 },
  { name: "periodoHistorico", label: "Período histórico requerido", type: "text", col: 6, placeholder: "Ej: 24 meses" },
  { name: "volumenEstimado", label: "Volumen estimado", type: "text", col: 6 },
  { name: "frecuenciaActualizacion", label: "Frecuencia de actualización", type: "select", options: FRECUENCIA_ACTUALIZACION, col: 6 },
  { name: "hClasificacion", label: "Clasificación y tratamiento de la información", type: "heading" },
  { name: "datosPersonales", parent: "clasificacionTratamiento", label: "¿Contiene datos personales?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "datosSensibles", parent: "clasificacionTratamiento", label: "¿Contiene datos sensibles o confidenciales?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "datosBancosComerciosAliados", parent: "clasificacionTratamiento", label: "¿Contiene datos de bancos, comercios o aliados?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "requiereAnonimizacion", parent: "clasificacionTratamiento", label: "¿Requiere anonimización?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "requiereEnmascaramiento", parent: "clasificacionTratamiento", label: "¿Requiere enmascaramiento?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "requiereAutorizacionEspecial", parent: "clasificacionTratamiento", label: "¿Requiere autorización especial?", type: "radio-group", options: SI_NO_NA, col: 6 },
  { name: "clasificacionInformacion", label: "Clasificación de la información", type: "select", options: CLASIFICACION_INFO, col: 6 },
  { name: "riesgoDesactualizados", label: "Riesgo por datos desactualizados", type: "select", options: RIESGO_DESACTUALIZADOS, col: 6 },
  { name: "usoIa", label: "¿Cómo utilizará la IA este conjunto de datos?", type: "textarea", col: 12, placeholder: "Ej: Entrenamiento, Inferencia, Búsquedas RAG, Embeddings, Monitoreo, Scoring, Clasificación" },
  { name: "controlesSeguridad", label: "Controles de seguridad existentes", type: "textarea", col: 12, placeholder: "Ej: Cifrado, Tokenización, Control de acceso, Segregación de funciones, Auditoría" },
  { name: "observaciones", label: "Observaciones", type: "textarea", col: 12 }
];

// Campos de cada KPI (sección 9).
export const kpiItemFields = [
  { name: "dimension", label: "Dimensión", type: "select", options: KPI_DIMENSIONES, col: 6 },
  { name: "nombre", label: "Nombre del KPI", type: "text", required: true, col: 6 },
  { name: "formula", label: "Fórmula de cálculo", type: "textarea", col: 12 },
  { name: "lineaBase", label: "Línea base", type: "text", required: true, col: 6 },
  { name: "meta", label: "Meta objetivo", type: "text", required: true, col: 6 },
  { name: "unidad", label: "Unidad de medida", type: "select", options: KPI_UNIDADES, col: 6 },
  { name: "fuente", label: "Fuente de medición", type: "text", required: true, col: 6 },
  { name: "frecuencia", label: "Frecuencia", type: "select", options: KPI_FRECUENCIAS, col: 6 },
  { name: "responsable", label: "Responsable", type: "text", col: 6 }
];

export const businessUseCaseSchema = [
  {
    id: "info-general",
    title: "1. Información General",
    fields: [
      { name: "nombre", label: "Nombre del caso de uso", type: "text", required: true, col: 8 },
      { name: "fecha", label: "Fecha", type: "date", col: 4 },
      { name: "area", label: "Área proponente", type: "text", required: true, col: 6 },
      { name: "responsable", label: "Responsable", type: "text", required: true, col: 6 },
      { name: "sponsorCoe", label: "Sponsor CoE", type: "text", col: 6 },
      { name: "estado", label: "Estado", type: "select", col: 6, options: ESTADOS },
      { name: "grupoCelula", label: "Grupo Célula CoE", type: "select", col: 6, options: GRUPOS_CELULA },
      { name: "confidencialidad", label: "Nivel de confidencialidad", type: "select", col: 6, options: CONFIDENCIALIDAD }
    ]
  },
  {
    id: "problema",
    title: "2. Problema u Oportunidad",
    fields: [
      { name: "descripcionProblema", label: "Descripción del problema", type: "textarea", required: true, col: 12 },
      {
        name: "procesoImpactado", label: "Seleccione el elemento impactado", type: "impacted-element", required: true, col: 12,
        options: ELEMENTOS_IMPACTADOS, help: "Proceso / elemento impactado. Al seleccionarlo se muestran los campos específicos."
      },
      { name: "situacionActual", label: "Situación actual", type: "textarea", col: 6 },
      { name: "areasInvolucradas", label: "Áreas involucradas", type: "textarea", col: 6 },
      { name: "causaRaiz", label: "Causa raíz preliminar", type: "textarea", col: 6 },
      { name: "frecuenciaProblema", label: "Frecuencia del problema", type: "select", col: 6, options: FRECUENCIA_PROBLEMA },
      { name: "volumen", label: "Volumen aproximado", type: "text", col: 6 },
      { name: "usuariosBeneficiados", label: "Usuarios beneficiados", type: "checkbox-group", col: 12, options: USUARIOS_BENEFICIADOS },
      { name: "impactoActual", label: "Impacto actual", type: "checkbox-group", col: 12, options: IMPACTO_ACTUAL },
      { name: "criticidadActual", label: "Criticidad actual", type: "select", col: 6, options: CRITICIDAD_ACTUAL },
      { name: "consecuenciaNoResolver", label: "Consecuencia de no resolverlo", type: "select", col: 6, options: CONSECUENCIA_NO_RESOLVER }
    ]
  },
  {
    id: "objetivo",
    title: "3. Objetivo del caso de uso",
    fields: [
      { name: "objetivoPrincipal", label: "Objetivo principal", type: "textarea", required: true, col: 12 },
      {
        name: "objetivosSecundarios", label: "Objetivos secundarios", type: "string-list", col: 12,
        itemLabel: "Objetivo Secundario", addLabel: "+ Agregar objetivo secundario", removeLabel: "Eliminar",
        help: "Liste los objetivos secundarios, uno por registro."
      },
      { name: "hipotesisValor", label: "Hipótesis de valor", type: "textarea", col: 6 },
      { name: "comoAyudaIa", label: "¿Cómo ayudaría la IA?", type: "textarea", col: 6 },
      { name: "resultadoEsperado", label: "Resultado esperado", type: "select", col: 6, options: RESULTADO_ESPERADO },
      { name: "nivelAutonomia", label: "Nivel de autonomía esperado", type: "select", col: 6, options: NIVEL_AUTONOMIA }
    ]
  },
  {
    id: "solucion",
    title: "4. Descripción de la Solución de IA Propuesta",
    fields: [
      { name: "supervisionHumana", label: "Supervisión humana requerida", type: "radio", col: 4, options: SI_NO },
      { name: "alcanceInicial", label: "Alcance inicial", type: "textarea", col: 6 },
      { name: "fueraAlcance", label: "Fuera de alcance", type: "textarea", col: 6 },
      { name: "descripcionFuncional", label: "Descripción funcional", type: "textarea", required: true, col: 12, placeholder: "Explique cómo funcionará la solución desde la perspectiva del usuario final." },
      { name: "entradaInformacion", label: "Entrada de información", type: "textarea", required: true, col: 6, placeholder: "Indique qué información recibirá la IA para operar." },
      { name: "salidaEsperada", label: "Salida esperada", type: "textarea", required: true, col: 6 },
      { name: "usuariosSolucion", label: "Usuarios de la solución", type: "text", required: true, col: 6 },
      { name: "canalUso", label: "Canal de uso", type: "select", required: true, col: 6, options: CANAL_USO },
      { name: "frecuenciaUso", label: "Frecuencia de uso esperada", type: "select", required: true, col: 6, options: FRECUENCIA_USO },
      {
        name: "nivelExplicabilidad", label: "Nivel de explicabilidad requerido", type: "select", required: true, col: 6, options: EXPLICABILIDAD,
        help: "Qué tan importante es comprender y justificar las decisiones o recomendaciones generadas por la IA."
      },
      {
        name: "toleranciaError", label: "Tolerancia al error", type: "select", required: true, col: 6, options: TOLERANCIA_ERROR,
        help: "Nivel de impacto que tendría un error de la solución."
      },
      { name: "justificacionTolerancia", label: "Justificación de la tolerancia al error", type: "textarea", col: 6 }
    ]
  },
  {
    id: "datos",
    title: "5. Datos, Documentos y Conocimiento Requerido",
    fields: [
      { name: "fuentesDatos", label: "Fuentes de datos", type: "textarea", required: true, col: 12, placeholder: "Sistemas, bases de datos, logs, tickets, reportes, documentos, contratos, manuales, APIs, archivos, correos u otras fuentes." },
      { name: "datosEspecificos", label: "Datos específicos", type: "textarea", col: 12 },
      {
        name: "tiposInformacion", label: "Detalle de tipos de información", type: "record-list", col: 12,
        itemTitle: "Tipo de información", addLabel: "+ Agregar tipo de información", removeLabel: "Eliminar Tipo de Información",
        itemFields: tipoInformacionItemFields,
        completeKeys: ["tipo", "descripcionDatos", "disponibilidad"],
        legacy: { key: "descripcionDatos", mode: "single" },
        help: "Seleccione y describa cada tipo de información que utilizará la solución y sus características específicas."
      },
      { name: "datosSuficientes", label: "¿Los datos son suficientes, confiables, autorizados y seguros para soportar este caso de uso?", type: "select", required: true, col: 6, options: DATOS_SUFICIENTES },
      { name: "justificacionDatos", label: "Justificación", type: "textarea", col: 6 }
    ]
  },
  {
    id: "valor",
    title: "6. Valor Esperado y Beneficios",
    fields: [
      { name: "tipoValor", label: "Tipo de valor principal", type: "select", required: true, col: 6, options: TIPO_VALOR },
      { name: "beneficioEsperado", label: "Beneficio esperado", type: "textarea", required: true, col: 6 },
      { name: "indicadorBase", label: "Indicador actual base", type: "text", required: true, col: 6 },
      { name: "metaEsperada", label: "Meta esperada", type: "text", required: true, col: 6 },
      { name: "beneficioEconomico", label: "Beneficio económico estimado", type: "textarea", col: 6 },
      { name: "valorEconomicoCop", label: "Valor económico estimado (COP)", type: "currency", col: 6 },
      { name: "beneficioOperativo", label: "Beneficio operativo", type: "textarea", col: 6 },
      { name: "beneficioClientes", label: "Beneficio para clientes o participantes", type: "textarea", col: 6 },
      { name: "beneficioRiesgo", label: "Beneficio de riesgo o cumplimiento", type: "textarea", col: 6 },
      { name: "horizonteValor", label: "Horizonte de captura de valor", type: "select", required: true, col: 6, options: HORIZONTE_VALOR }
    ]
  },
  {
    id: "riesgos",
    title: "7. Riesgos del caso de uso",
    fields: [
      { name: "matrizRiesgos", label: "Matriz de riesgos", type: "risk-matrix", col: 12 },
      {
        name: "riesgoTotal", label: "Riesgo total preliminar", type: "readonly-computed", col: 6,
        help: "Se calcula automáticamente como el nivel más alto de la matriz de riesgos. No es editable."
      },
      { name: "aprobaciones", label: "Revisiones y aprobaciones requeridas", type: "approval-table", col: 12 }
    ]
  },
  {
    id: "implementacion",
    title: "8. Plan de Implementación",
    fields: [
      { name: "alcancePrototipo", label: "Alcance del prototipo", type: "textarea", required: true, col: 6 },
      { name: "alcancePiloto", label: "Alcance del piloto", type: "textarea", required: true, col: 6 },
      {
        name: "criteriosExitoPiloto", label: "Criterios de éxito del piloto", type: "textarea", required: true, col: 6,
        placeholder: "Ej: reducción del tiempo de respuesta en 30 %; precisión superior al 90 %; reducción del backlog en 20 %."
      },
      { name: "criteriosEscalar", label: "Criterios para escalar a producción", type: "textarea", col: 6 },
      { name: "criteriosDetener", label: "Criterios para detener o descartar la iniciativa", type: "textarea", col: 6 },
      { name: "dependenciasClave", label: "Dependencias clave", type: "textarea", col: 6 },
      { name: "riesgosImplementacion", label: "Riesgos de implementación", type: "textarea", col: 6 },
      { name: "planRollback", label: "Plan de reversa / rollback", type: "textarea", col: 6 },
      { name: "fechaEsperada", label: "Fecha esperada", type: "date", col: 4 },
      { name: "patrocinadorNegocio", label: "Patrocinador de negocio", type: "text", col: 4 },
      { name: "liderImplementacion", label: "Líder responsable de implementación", type: "text", col: 4 }
    ]
  },
  {
    id: "kpis",
    title: "9. Indicadores Clave de Desempeño (KPIs)",
    notice: "Cada KPI debe estar definido con: línea base medible, meta cuantificable, periodicidad de medición, fuente de datos verificable y responsable de seguimiento.",
    fields: [
      {
        name: "kpis", label: "Indicadores clave de desempeño", type: "record-list", col: 12,
        itemTitle: "KPI", addLabel: "+ Agregar KPI", removeLabel: "Eliminar KPI",
        itemFields: kpiItemFields,
        requiredKeys: ["nombre", "lineaBase", "meta", "fuente"],
        completeKeys: ["nombre", "lineaBase", "meta", "fuente"],
        legacy: { key: "nombre", mode: "lines" },
        help: "Agregue al menos un KPI con nombre, línea base, meta y fuente de medición."
      }
    ]
  }
];

// Lista de campos obligatorios simples (derivada del esquema).
export const requiredBusinessFields = businessUseCaseSchema
  .flatMap((s) => s.fields)
  .filter((f) => f.required)
  .map((f) => f.name);
