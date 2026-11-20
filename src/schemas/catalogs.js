// Catálogos de la Ficha de Caso de Uso de IA v1.0.1 (Redeban).
// Los valores son EXACTAMENTE los de la especificación; los valores guardados
// son los mismos textos de las opciones. No repetir estos arrays en otros archivos.

const f = (arr) => Object.freeze([...arr]);

// 1. Información general
export const ESTADOS = f(["Idea", "Evaluación", "Piloto", "Producción", "En análisis", "Priorizado", "Prototipo", "Descartado"]);
export const GRUPOS_CELULA = f([
  "Célula 1: Gobierno, Riesgo y Cumplimiento",
  "Célula 2: Producto, Negocio y Ecosistema",
  "Célula 3: Datos, Analítica y Modelos",
  "Célula 4: Operaciones, Automatización y AI Ops",
  "Célula 5: Arquitectura, Tecnología y LLMOps/MLOps",
  "Célula 6: Adopción, Formación y Cultura"
]);
export const CONFIDENCIALIDAD = f(["Público", "Interno", "Confidencial", "Crítico"]);

// 2. Problema u oportunidad
export const ELEMENTOS_IMPACTADOS = f(["Proceso", "Producto", "Servicio", "Sistema", "Canal", "Función"]);
export const CRITICIDAD_SISTEMA = f(["Alta", "Media", "Baja"]);
export const TIPOS_CANAL = f(["Web", "Móvil", "Oficina", "Call Center", "API", "Otro"]);
export const FRECUENCIA_PROBLEMA = f(["Diario", "Semanal", "Mensual", "Eventual", "Crítico por evento"]);
export const USUARIOS_BENEFICIADOS = f(["Usuarios internos", "Bancos", "Comercios", "Aliados", "Experiencia usuario", "Cumplimiento"]);
export const IMPACTO_ACTUAL = f(["Tiempo excesivo", "Errores/Reprocesos", "Costos operativos", "Riesgos", "Experiencia usuario", "Cumplimiento"]);
export const CRITICIDAD_ACTUAL = f(["Crítica", "Alta", "Media", "Baja"]);
export const CONSECUENCIA_NO_RESOLVER = f(["Impacto operativo", "Financiero", "Reputacional", "Comercial", "Regulatorio"]);

// 3. Objetivo
export const RESULTADO_ESPERADO = f([
  "Predicción", "Automatización", "Clasificación", "Recomendaciones", "Detección de anomalías",
  "Asistente conversacional", "Generación documental", "Otro"
]);
export const NIVEL_AUTONOMIA = f(["Asistencia", "Recomendación", "Priorización", "Automatización parcial", "Agente supervisado"]);

// 4. Solución
export const SI_NO = f(["Sí", "No"]);
export const CANAL_USO = f([
  "Portal Interno", "Herramienta de Tickets", "Dashboard", "API", "Chatbot", "Asistente Corporativo",
  "Aplicación Existente", "Aplicación Móvil", "Correo Electrónico", "Canal Omnicanal", "Otro"
]);
export const FRECUENCIA_USO = f(["Ocasional", "Diaria", "Semanal", "Mensual", "Por Evento", "Continua", "Tiempo Real"]);
export const EXPLICABILIDAD = f(["Bajo", "Medio", "Alto"]);
export const TOLERANCIA_ERROR = f(["Baja", "Media", "Alta"]);

// 5. Datos
export const TIPOS_INFORMACION = f([
  "Estructurada", "No estructurada", "Semiestructurada", "Transaccional", "Documental", "Operacional", "Comercial", "Técnica"
]);
export const DISPONIBILIDAD_DATOS = f(["Disponible", "Parcialmente Disponible", "No Disponible", "Requiere Integración"]);
export const CALIDAD_DATOS = f(["Alta", "Media", "Baja", "Desconocida"]);
export const FRECUENCIA_ACTUALIZACION = f(["Tiempo Real", "Diaria", "Semanal", "Mensual", "Bajo Demanda"]);
export const SI_NO_NA = f(["Sí", "No", "N/A"]);
export const CLASIFICACION_INFO = f(["Pública", "Uso Interno", "Confidencial", "Restringida", "Secreta"]);
export const RIESGO_DESACTUALIZADOS = f(["Bajo", "Medio", "Alto"]);
export const DATOS_SUFICIENTES = f(["Sí", "Parcialmente", "No"]);

// 6. Valor
export const TIPO_VALOR = f([
  "Eficiencia", "Reducción de Riesgo", "Incremento de Ingresos", "Mejora de Experiencia", "Cumplimiento Regulatorio",
  "Resiliencia Operacional", "Productividad", "Innovación", "Optimización de Costos", "Transformación Digital"
]);
export const HORIZONTE_VALOR = f(["Corto Plazo (0 a 6 meses)", "Mediano Plazo (6 a 18 meses)", "Largo Plazo (Más de 18 meses)"]);

// 7. Riesgos
export const RISK_LEVELS = f(["Bajo", "Medio", "Alto", "Crítico"]);
export const RISK_LEVEL_VALUE = Object.freeze({ Bajo: 1, Medio: 2, Alto: 3, "Crítico": 4 });

// 9. KPIs
export const KPI_DIMENSIONES = f([
  "Eficiencia", "Productividad", "Calidad", "Experiencia de Usuario", "Riesgo", "Cumplimiento", "Seguridad", "Adopción", "Costo", "Valor Económico"
]);
export const KPI_UNIDADES = f(["%", "Minutos", "Horas", "Días", "COP", "Cantidad", "Tasa"]);
export const KPI_FRECUENCIAS = f(["Tiempo Real", "Diaria", "Semanal", "Mensual", "Trimestral"]);

// Campos específicos por elemento impactado (sección 2). Cada tipo tiene 8 campos.
// type: text | textarea | select | number
const t = (name, label, extra = {}) => ({ name, label, type: "text", ...extra });
const ta = (name, label) => ({ name, label, type: "textarea" });

export const IMPACTED_ELEMENT_FIELDS = Object.freeze({
  Proceso: [
    t("nombre", "Nombre del proceso", { required: true }),
    t("duenoProceso", "Dueño del proceso"),
    t("areaResponsable", "Área responsable"),
    ta("relacionObjetivos", "Relación con los objetivos de negocio"),
    ta("flujoActual", "Descripción del flujo actual del proceso"),
    ta("kpisAfectados", "Indicadores (KPIs) afectados"),
    t("volumenPromedio", "Volumen promedio gestionado"),
    ta("impactoEsperado", "Impacto esperado sobre el proceso")
  ],
  Producto: [
    t("nombre", "Nombre del producto", { required: true }),
    t("propietario", "Propietario del producto"),
    t("segmentoClientes", "Segmento de clientes objetivo"),
    ta("propuestaValor", "Propuesta de valor del producto"),
    ta("caracteristicasAfectadas", "Características afectadas"),
    t("volumenClientes", "Volumen de clientes impactados"),
    t("ingresosAsociados", "Ingresos o negocio asociados"),
    ta("impactoEsperado", "Impacto esperado sobre el producto")
  ],
  Servicio: [
    t("nombre", "Nombre del servicio", { required: true }),
    t("responsable", "Responsable del servicio"),
    ta("descripcion", "Descripción del servicio"),
    t("clientesConsumidores", "Clientes o usuarios consumidores"),
    ta("sla", "Acuerdos de nivel de servicio (SLA)"),
    { name: "disponibilidadRequerida", label: "Disponibilidad requerida (%)", type: "number", min: 0, max: 100, step: "any" },
    ta("procesosConsumen", "Procesos que consumen el servicio"),
    ta("impactoEsperado", "Impacto esperado sobre el servicio")
  ],
  Sistema: [
    t("nombre", "Nombre del sistema", { required: true }),
    t("owner", "Owner / Responsable"),
    t("proveedor", "Proveedor o fabricante"),
    ta("funcionalidadPrincipal", "Funcionalidad principal"),
    ta("sistemasIntegrados", "Sistemas integrados"),
    { name: "criticidadNegocio", label: "Criticidad para el negocio", type: "select", options: CRITICIDAD_SISTEMA },
    t("volumenUsuarios", "Volumen aproximado de usuarios"),
    ta("impactoEsperado", "Impacto esperado sobre el sistema")
  ],
  Canal: [
    t("nombre", "Nombre del canal", { required: true }),
    t("responsable", "Responsable del canal"),
    { name: "tipoCanal", label: "Tipo de canal", type: "select", options: TIPOS_CANAL },
    t("usuariosCanal", "Usuarios o clientes que utilizan el canal"),
    t("volumenTransacciones", "Volumen de transacciones mensual"),
    ta("procesosSoportados", "Procesos soportados por el canal"),
    ta("indicadoresAfectados", "Indicadores afectados"),
    ta("impactoEsperado", "Impacto esperado sobre el canal")
  ],
  "Función": [
    t("nombre", "Nombre de la función", { required: true }),
    t("areaResponsable", "Área responsable"),
    ta("objetivo", "Objetivo de la función"),
    ta("actividades", "Principales actividades ejecutadas"),
    ta("roles", "Roles involucrados"),
    ta("dependencias", "Dependencias con otras funciones"),
    ta("indicadoresAsociados", "Indicadores asociados"),
    ta("impactoEsperado", "Impacto esperado sobre la función")
  ]
});
