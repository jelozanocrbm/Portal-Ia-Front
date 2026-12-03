import { describe, it, expect } from "vitest";
import * as C from "../schemas/catalogs";
import { businessUseCaseSchema, tipoInformacionItemFields, kpiItemFields } from "../schemas/businessUseCaseSchema";

const EXPECTED = {
  ESTADOS: ["Idea", "Evaluación", "Piloto", "Producción", "En análisis", "Priorizado", "Prototipo", "Descartado"],
  GRUPOS_CELULA: [
    "Célula 1: Gobierno, Riesgo y Cumplimiento",
    "Célula 2: Producto, Negocio y Ecosistema",
    "Célula 3: Datos, Analítica y Modelos",
    "Célula 4: Operaciones, Automatización y AI Ops",
    "Célula 5: Arquitectura, Tecnología y LLMOps/MLOps",
    "Célula 6: Adopción, Formación y Cultura"
  ],
  CONFIDENCIALIDAD: ["Público", "Interno", "Confidencial", "Crítico"],
  ELEMENTOS_IMPACTADOS: ["Proceso", "Producto", "Servicio", "Sistema", "Canal", "Función"],
  CRITICIDAD_SISTEMA: ["Alta", "Media", "Baja"],
  TIPOS_CANAL: ["Web", "Móvil", "Oficina", "Call Center", "API", "Otro"],
  FRECUENCIA_PROBLEMA: ["Diario", "Semanal", "Mensual", "Eventual", "Crítico por evento"],
  USUARIOS_BENEFICIADOS: ["Usuarios internos", "Bancos", "Comercios", "Aliados", "Experiencia usuario", "Cumplimiento"],
  IMPACTO_ACTUAL: ["Tiempo excesivo", "Errores/Reprocesos", "Costos operativos", "Riesgos", "Experiencia usuario", "Cumplimiento"],
  CRITICIDAD_ACTUAL: ["Crítica", "Alta", "Media", "Baja"],
  CONSECUENCIA_NO_RESOLVER: ["Impacto operativo", "Financiero", "Reputacional", "Comercial", "Regulatorio"],
  RESULTADO_ESPERADO: [
    "Predicción", "Automatización", "Clasificación", "Recomendaciones", "Detección de anomalías",
    "Asistente conversacional", "Generación documental", "Otro"
  ],
  NIVEL_AUTONOMIA: ["Asistencia", "Recomendación", "Priorización", "Automatización parcial", "Agente supervisado"],
  SI_NO: ["Sí", "No"],
  CANAL_USO: [
    "Portal Interno", "Herramienta de Tickets", "Dashboard", "API", "Chatbot", "Asistente Corporativo",
    "Aplicación Existente", "Aplicación Móvil", "Correo Electrónico", "Canal Omnicanal", "Otro"
  ],
  FRECUENCIA_USO: ["Ocasional", "Diaria", "Semanal", "Mensual", "Por Evento", "Continua", "Tiempo Real"],
  EXPLICABILIDAD: ["Bajo", "Medio", "Alto"],
  TOLERANCIA_ERROR: ["Baja", "Media", "Alta"],
  TIPOS_INFORMACION: ["Estructurada", "No estructurada", "Semiestructurada", "Transaccional", "Documental", "Operacional", "Comercial", "Técnica"],
  DISPONIBILIDAD_DATOS: ["Disponible", "Parcialmente Disponible", "No Disponible", "Requiere Integración"],
  CALIDAD_DATOS: ["Alta", "Media", "Baja", "Desconocida"],
  FRECUENCIA_ACTUALIZACION: ["Tiempo Real", "Diaria", "Semanal", "Mensual", "Bajo Demanda"],
  SI_NO_NA: ["Sí", "No", "N/A"],
  CLASIFICACION_INFO: ["Pública", "Uso Interno", "Confidencial", "Restringida", "Secreta"],
  RIESGO_DESACTUALIZADOS: ["Bajo", "Medio", "Alto"],
  DATOS_SUFICIENTES: ["Sí", "Parcialmente", "No"],
  TIPO_VALOR: [
    "Eficiencia", "Reducción de Riesgo", "Incremento de Ingresos", "Mejora de Experiencia", "Cumplimiento Regulatorio",
    "Resiliencia Operacional", "Productividad", "Innovación", "Optimización de Costos", "Transformación Digital"
  ],
  HORIZONTE_VALOR: ["Corto Plazo (0 a 6 meses)", "Mediano Plazo (6 a 18 meses)", "Largo Plazo (Más de 18 meses)"],
  RISK_LEVELS: ["Bajo", "Medio", "Alto", "Crítico"],
  KPI_DIMENSIONES: ["Eficiencia", "Productividad", "Calidad", "Experiencia de Usuario", "Riesgo", "Cumplimiento", "Seguridad", "Adopción", "Costo", "Valor Económico"],
  KPI_UNIDADES: ["%", "Minutos", "Horas", "Días", "COP", "Cantidad", "Tasa"],
  KPI_FRECUENCIAS: ["Tiempo Real", "Diaria", "Semanal", "Mensual", "Trimestral"]
};

describe("catalogos exactos de la ficha v1.0.1", () => {
  for (const [name, expected] of Object.entries(EXPECTED)) {
    it(`${name} coincide exactamente y no tiene duplicados`, () => {
      expect([...C[name]]).toEqual(expected);
      expect(new Set(C[name]).size).toBe(C[name].length);
    });
  }

  it("RISK_LEVEL_VALUE mapea Bajo=1, Medio=2, Alto=3, Crítico=4", () => {
    expect(C.RISK_LEVEL_VALUE).toEqual({ Bajo: 1, Medio: 2, Alto: 3, "Crítico": 4 });
  });
});

describe("campos por elemento impactado", () => {
  const LABELS = {
    Proceso: ["Nombre del proceso", "Dueño del proceso", "Área responsable", "Relación con los objetivos de negocio", "Descripción del flujo actual del proceso", "Indicadores (KPIs) afectados", "Volumen promedio gestionado", "Impacto esperado sobre el proceso"],
    Producto: ["Nombre del producto", "Propietario del producto", "Segmento de clientes objetivo", "Propuesta de valor del producto", "Características afectadas", "Volumen de clientes impactados", "Ingresos o negocio asociados", "Impacto esperado sobre el producto"],
    Servicio: ["Nombre del servicio", "Responsable del servicio", "Descripción del servicio", "Clientes o usuarios consumidores", "Acuerdos de nivel de servicio (SLA)", "Disponibilidad requerida (%)", "Procesos que consumen el servicio", "Impacto esperado sobre el servicio"],
    Sistema: ["Nombre del sistema", "Owner / Responsable", "Proveedor o fabricante", "Funcionalidad principal", "Sistemas integrados", "Criticidad para el negocio", "Volumen aproximado de usuarios", "Impacto esperado sobre el sistema"],
    Canal: ["Nombre del canal", "Responsable del canal", "Tipo de canal", "Usuarios o clientes que utilizan el canal", "Volumen de transacciones mensual", "Procesos soportados por el canal", "Indicadores afectados", "Impacto esperado sobre el canal"],
    "Función": ["Nombre de la función", "Área responsable", "Objetivo de la función", "Principales actividades ejecutadas", "Roles involucrados", "Dependencias con otras funciones", "Indicadores asociados", "Impacto esperado sobre la función"]
  };

  it("cada uno de los 6 tipos tiene sus 8 campos con etiquetas exactas", () => {
    expect(Object.keys(C.IMPACTED_ELEMENT_FIELDS)).toEqual(C.ELEMENTOS_IMPACTADOS.slice());
    for (const tipo of C.ELEMENTOS_IMPACTADOS) {
      expect(C.IMPACTED_ELEMENT_FIELDS[tipo].map((f) => f.label)).toEqual(LABELS[tipo]);
      const names = C.IMPACTED_ELEMENT_FIELDS[tipo].map((f) => f.name);
      expect(new Set(names).size).toBe(8);
    }
  });

  it("Servicio acepta 0-100 con decimales; Sistema y Canal usan selects de catalogo", () => {
    const disp = C.IMPACTED_ELEMENT_FIELDS.Servicio.find((f) => f.name === "disponibilidadRequerida");
    expect(disp).toMatchObject({ type: "number", min: 0, max: 100, step: "any" });
    expect(C.IMPACTED_ELEMENT_FIELDS.Sistema.find((f) => f.name === "criticidadNegocio").options).toBe(C.CRITICIDAD_SISTEMA);
    expect(C.IMPACTED_ELEMENT_FIELDS.Canal.find((f) => f.name === "tipoCanal").options).toBe(C.TIPOS_CANAL);
  });
});

describe("el esquema usa los catalogos", () => {
  const fields = Object.fromEntries(businessUseCaseSchema.flatMap((s) => s.fields).map((f) => [f.name, f]));
  const MAP = {
    estado: "ESTADOS", grupoCelula: "GRUPOS_CELULA", confidencialidad: "CONFIDENCIALIDAD", procesoImpactado: "ELEMENTOS_IMPACTADOS",
    frecuenciaProblema: "FRECUENCIA_PROBLEMA", usuariosBeneficiados: "USUARIOS_BENEFICIADOS", impactoActual: "IMPACTO_ACTUAL",
    criticidadActual: "CRITICIDAD_ACTUAL", consecuenciaNoResolver: "CONSECUENCIA_NO_RESOLVER", resultadoEsperado: "RESULTADO_ESPERADO",
    nivelAutonomia: "NIVEL_AUTONOMIA", supervisionHumana: "SI_NO", canalUso: "CANAL_USO", frecuenciaUso: "FRECUENCIA_USO",
    nivelExplicabilidad: "EXPLICABILIDAD", toleranciaError: "TOLERANCIA_ERROR", datosSuficientes: "DATOS_SUFICIENTES",
    tipoValor: "TIPO_VALOR", horizonteValor: "HORIZONTE_VALOR"
  };
  for (const [field, cat] of Object.entries(MAP)) {
    it(`${field} -> ${cat}`, () => {
      expect(fields[field].options).toBe(C[cat]);
    });
  }

  it("registros de tipos de informacion: selects y 6 preguntas Sí/No/N/A", () => {
    const by = Object.fromEntries(tipoInformacionItemFields.map((f) => [f.name, f]));
    expect(by.tipo.options).toBe(C.TIPOS_INFORMACION);
    expect(by.disponibilidad.options).toBe(C.DISPONIBILIDAD_DATOS);
    expect(by.calidadPercibida.options).toBe(C.CALIDAD_DATOS);
    expect(by.frecuenciaActualizacion.options).toBe(C.FRECUENCIA_ACTUALIZACION);
    expect(by.clasificacionInformacion.options).toBe(C.CLASIFICACION_INFO);
    expect(by.riesgoDesactualizados.options).toBe(C.RIESGO_DESACTUALIZADOS);
    const preguntas = tipoInformacionItemFields.filter((f) => f.parent === "clasificacionTratamiento");
    expect(preguntas).toHaveLength(6);
    for (const p of preguntas) expect(p.options).toBe(C.SI_NO_NA);
  });

  it("KPIs: campos y catalogos", () => {
    expect(kpiItemFields.map((f) => f.name)).toEqual(["dimension", "nombre", "formula", "lineaBase", "meta", "unidad", "fuente", "frecuencia", "responsable"]);
    const by = Object.fromEntries(kpiItemFields.map((f) => [f.name, f]));
    expect(by.dimension.options).toBe(C.KPI_DIMENSIONES);
    expect(by.unidad.options).toBe(C.KPI_UNIDADES);
    expect(by.frecuencia.options).toBe(C.KPI_FRECUENCIAS);
  });
});
