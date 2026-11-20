// Esquema declarativo del formulario de Iniciativa técnica.
// Modela las 9 secciones (campos, preguntas y opciones) tomadas del formulario
// del Comité Técnico. El componente lo renderiza dinámicamente.
//
// Tipos de campo soportados: text | email | number | date | textarea | select | checkbox-group
// col: ancho en una grilla de 12 columnas (12, 8, 6, 4, 3)

export const technicalInitiativeSchema = [
  {
    id: "identificacion",
    title: "1. Identificación y clasificación",
    fields: [
      { name: "nombre", label: "Nombre de la iniciativa", type: "text", required: true, col: 8, placeholder: "Implementación de Splunk AI Assistant" },
      { name: "fecha", label: "Fecha de solicitud", type: "date", required: true, col: 4 },
      { name: "area", label: "Área solicitante", type: "text", required: true, col: 4 },
      { name: "patrocinador", label: "Patrocinador", type: "text", col: 4 },
      { name: "lider", label: "Líder técnico", type: "text", required: true, col: 4 },
      {
        name: "tipo", label: "Tipo de iniciativa", type: "select", required: true, col: 6,
        options: ["Capacidad IA en herramienta existente", "Adquisición de producto con IA", "Nueva plataforma de IA", "Agente o sistema multiagente", "Observabilidad / AIOps", "Seguridad / AI Security", "Datos / Analítica / RAG", "MLOps / LLMOps / AgentOps", "Cloud Foundation / Modernización", "FinOps", "Resiliencia / Continuidad", "Gobierno de IA", "Otra"]
      },
      {
        name: "madurez", label: "Estado de madurez", type: "select", col: 6,
        options: ["Idea", "Exploración", "Evaluación de proveedor", "PoC", "MVP", "Producción", "Escalamiento"]
      },
      { name: "resumen", label: "Resumen ejecutivo de la iniciativa", type: "textarea", required: true, col: 12, placeholder: "Qué se propone, para quién, qué capacidad habilita y cuál sería el resultado esperado." }
    ]
  },
  {
    id: "problema",
    title: "2. Problema, valor y alineación",
    fields: [
      { name: "problema", label: "¿Qué problema técnico u operativo resuelve?", type: "textarea", required: true, col: 6 },
      { name: "noImplementar", label: "¿Qué ocurre si no se implementa en los próximos 12 meses?", type: "textarea", col: 6, placeholder: "Riesgo, costo, deuda técnica, pérdida de oportunidad o dependencia." },
      {
        name: "motivadores", label: "Motivadores estratégicos", type: "checkbox-group", col: 12,
        options: ["Eficiencia operacional", "Reducción de costos", "Seguridad", "Cumplimiento", "Resiliencia", "Escalabilidad", "Automatización", "Innovación", "Gobierno", "Experiencia de usuario"]
      },
      { name: "beneficios", label: "Beneficios esperados", type: "textarea", col: 6, placeholder: "Beneficio técnico, operativo, económico o de riesgo." },
      { name: "kpis", label: "KPIs y línea base", type: "textarea", col: 6, placeholder: "MTTR actual vs. objetivo, falsos positivos, horas/mes, adopción, disponibilidad, ahorro." },
      { name: "equivalente", label: "¿Existe una solución o capacidad corporativa equivalente?", type: "select", col: 6, options: ["No evaluado", "Sí", "Parcialmente", "No"] },
      { name: "herramientasActuales", label: "Capacidades o herramientas actuales revisadas", type: "text", col: 6, placeholder: "AWS, Microsoft 365, Splunk, Dynatrace, GitHub, Jira..." },
      { name: "alternativas", label: "Alternativas evaluadas y razón de la recomendación", type: "textarea", col: 12, placeholder: "Incluya Make vs. Buy, reutilización, SaaS/PaaS, producto alternativo y criterios de descarte." }
    ]
  },
  {
    id: "producto",
    title: "3. Producto, proveedor y adquisición",
    fields: [
      { name: "proveedor", label: "Fabricante / proveedor", type: "text", col: 4 },
      { name: "producto", label: "Producto y versión", type: "text", col: 4 },
      { name: "estadoProducto", label: "Estado comercial", type: "select", col: 4, options: ["No informado", "Disponibilidad general (GA)", "Preview", "Beta", "Roadmap", "Fin de vida anunciado"] },
      { name: "funcIa", label: "¿Qué funcionalidades usan IA y cuáles no?", type: "textarea", col: 6 },
      { name: "licenciasExtra", label: "¿Qué capacidades requieren licencia, módulo o consumo adicional?", type: "textarea", col: 6 },
      { name: "refFinanciero", label: "¿Tiene referencias en sector financiero?", type: "select", col: 4, options: ["No informado", "Sí, verificables", "Sí, no verificables", "No"] },
      { name: "presenciaColombia", label: "¿Tiene clientes o soporte en Colombia?", type: "select", col: 4, options: ["No informado", "Sí", "No"] },
      { name: "soporte", label: "¿Ofrece soporte 7x24?", type: "select", col: 4, options: ["No informado", "Sí", "No", "Con costo adicional"] },
      { name: "slaSoporte", label: "SLA, escalamiento y soporte local", type: "textarea", col: 6 },
      { name: "roadmap", label: "Roadmap, dependencia y permanencia", type: "textarea", col: 6, placeholder: "Próximos 12 meses, funciones en preview, soporte de largo plazo, riesgo de discontinuidad." },
      { name: "limitacion", label: "¿Cuál es la principal limitación reconocida por el proveedor?", type: "textarea", col: 6 },
      { name: "evidencias", label: "Evidencias solicitadas", type: "textarea", col: 6, placeholder: "Demo con datos controlados, referencias, fichas técnicas, certificaciones, pruebas de desempeño y seguridad." }
    ]
  },
  {
    id: "ia-pci-iso",
    title: "4. Capacidades de IA: PCI DSS e ISO/IEC 42001",
    notice: "Complete esta sección con evidencia suministrada por el fabricante. El objetivo es validar el uso seguro y gobernado de capacidades de IA en un entorno sujeto a PCI DSS e ISO/IEC 42001.",
    fields: [
      { name: "iaCapacidades", label: "Capacidades y funcionalidades que utilizan IA", type: "textarea", col: 6, group: "Alcance de la capacidad", placeholder: "Describa qué funciones usan IA y cuál es su propósito." },
      { name: "iaModelo", label: "Fabricante, modelo o servicio y versión", type: "textarea", col: 6, placeholder: "Proveedor, servicio utilizado, versión y modalidad de consumo." },
      { name: "iaLockin", label: "¿Existe dependencia de un único proveedor?", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaLimitaciones", label: "Limitaciones y escenarios de uso no recomendados", type: "textarea", col: 8 },
      { name: "pciDatos", label: "Información PCI involucrada", type: "checkbox-group", col: 12, group: "Datos y alcance PCI", options: ["PAN", "CVV", "Track Data", "Información tokenizada", "Ninguna"] },
      { name: "iaEntrenamiento", label: "¿Los datos entrenan modelos del proveedor?", type: "select", col: 4, options: ["No, con garantía contractual", "Opt-out disponible", "Sí", "No informado"] },
      { name: "iaSegregacion", label: "¿Existe segregación entre clientes?", type: "select", col: 4, options: ["Dedicada", "Lógica validada", "Compartida", "No informado"] },
      { name: "iaPciEvidencia", label: "¿Cuenta con evidencia PCI DSS aplicable?", type: "select", col: 4, options: ["Sí", "Parcial", "No", "No aplica"] },
      { name: "iaResidencia", label: "Residencia, procesamiento y transferencias de datos", type: "textarea", col: 6 },
      { name: "iaRetencion", label: "Retención, eliminación, enmascaramiento y tokenización", type: "textarea", col: 6 },
      { name: "iaIso42001", label: "¿El fabricante está certificado en ISO/IEC 42001?", type: "select", col: 4, group: "Gobierno de IA: ISO/IEC 42001", options: ["Sí, certificado vigente", "En proceso", "No", "No informado"] },
      { name: "iaSgia", label: "¿Dispone de un SGIA documentado?", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaRiesgosFormales", label: "¿Gestiona formalmente riesgos e impactos de IA?", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaCambios", label: "Gestión de cambios del modelo o servicio", type: "textarea", col: 6, placeholder: "Notificación, evaluación, versionado, pruebas y reversión." },
      { name: "iaTrazabilidad", label: "Trazabilidad, supervisión humana y responsabilidades", type: "textarea", col: 6 },
      { name: "iaControlesSeguridad", label: "Controles contra prompt injection, fuga de datos, abuso y contenido no permitido", type: "textarea", col: 6, group: "Seguridad, auditoría y operación" },
      { name: "iaAuditoria", label: "Registro y auditoría de prompts, respuestas, accesos y acciones", type: "textarea", col: 6 },
      { name: "iaLogs", label: "¿Exporta logs corporativos?", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaSplunk", label: "Integración con Splunk", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaDynatrace", label: "Integración con Dynatrace", type: "select", col: 4, options: ["Sí", "Parcial", "No"] },
      { name: "iaCostos", label: "Modelo de costos y licenciamiento de IA", type: "textarea", col: 6, placeholder: "Licencia, usuario, consumo, token, agente y costos adicionales." },
      { name: "iaEvidencias", label: "Evidencias requeridas al fabricante", type: "textarea", col: 6, placeholder: "Certificados, AOC, políticas, arquitectura, pruebas, logs de auditoría y condiciones contractuales." }
    ]
  },
  {
    id: "arquitectura",
    title: "5. Arquitectura, integración y operación",
    fields: [
      { name: "despliegue", label: "Modelo de despliegue", type: "select", col: 4, options: ["SaaS", "PaaS", "IaaS", "On-premise", "Híbrido", "Por definir"] },
      { name: "cloudRegion", label: "Cloud / región", type: "text", col: 4, placeholder: "AWS, Azure, multi-cloud, región..." },
      { name: "criticidad", label: "Criticidad propuesta", type: "select", col: 4, options: ["Baja", "Media", "Alta", "Crítica"] },
      { name: "arquitectura", label: "Componentes, dependencias y flujo de integración", type: "textarea", col: 6 },
      { name: "integraciones", label: "APIs, SDK, webhooks, eventos, conectores y MCP", type: "textarea", col: 6 },
      { name: "identidad", label: "Identidad, secretos y privilegios requeridos", type: "textarea", col: 6 },
      { name: "ecosistema", label: "Compatibilidad con el ecosistema corporativo", type: "textarea", col: 6, placeholder: "AWS, Splunk, Dynatrace, GitHub, Jira, ServiceNow, Microsoft 365, MongoDB, Teradata, Datapower..." },
      { name: "rto", label: "RTO", type: "text", col: 3 },
      { name: "rpo", label: "RPO", type: "text", col: 3 },
      { name: "availability", label: "Disponibilidad / SLA", type: "text", col: 3 },
      { name: "multiregion", label: "Multi-región", type: "select", col: 3, options: ["No evaluado", "Sí", "No", "No aplica"] },
      { name: "continuidad", label: "Continuidad, respaldo, degradación y salida", type: "textarea", col: 6 },
      { name: "operacion", label: "Modelo operativo y responsables", type: "textarea", col: 6, placeholder: "Owner, soporte L1/L2/L3, plataforma, modelos, prompts, agentes, cambios y despliegues." }
    ]
  },
  {
    id: "observabilidad",
    title: "6. Observabilidad y evaluación continua",
    fields: [
      { name: "telemetria", label: "Telemetría disponible", type: "checkbox-group", col: 12, options: ["Logs", "Métricas", "Trazas", "Auditoría", "Prompts/respuestas", "Tokens/costos", "Calidad/evaluaciones", "Acciones de agentes"] },
      { name: "obsIntegracion", label: "Dashboards, alertas e integración con observabilidad", type: "textarea", col: 6 },
      { name: "evalContinua", label: "Evaluación continua y umbrales", type: "textarea", col: 6, placeholder: "Drift, precisión, groundedness, toxicidad, error, latencia, costo, alertas y rollback." },
      { name: "auditoriaIa", label: "Trazabilidad de decisiones y auditoría", type: "textarea", col: 6 },
      { name: "pruebas", label: "Pruebas antes de producción", type: "textarea", col: 6, placeholder: "Funcionales, seguridad, resiliencia, carga, calidad IA, red team, UAT y recuperación." }
    ]
  },
  {
    id: "costos",
    title: "7. Costos, licenciamiento y salida",
    fields: [
      { name: "cobro", label: "Modelo de cobro", type: "checkbox-group", col: 12, options: ["Usuario", "Token", "Consulta", "Agente", "Volumen de datos", "Capacidad reservada", "Suscripción"] },
      { name: "costoInicial", label: "Costo inicial estimado", type: "text", col: 4, placeholder: "Moneda y valor" },
      { name: "costoMensual", label: "Costo mensual estimado", type: "text", col: 4 },
      { name: "tco", label: "TCO esperado", type: "text", col: 4 },
      { name: "dimensionamiento", label: "Supuestos de dimensionamiento y sensibilidad", type: "textarea", col: 6, placeholder: "Usuarios, consultas, tokens, datos, ambientes; costo a 2x y 3x." },
      { name: "costosOcultos", label: "Costos adicionales u ocultos", type: "textarea", col: 6, placeholder: "Integración, almacenamiento, egress, soporte, capacitación, modelos, ambientes, implementación." },
      { name: "finops", label: "Controles FinOps", type: "textarea", col: 6, placeholder: "Presupuesto, límites, cuotas, alertas, showback/chargeback, etiquetado y forecast." },
      { name: "salida", label: "Riesgo de lock-in y estrategia de salida", type: "textarea", col: 6, placeholder: "Exportación de datos/configuraciones, portabilidad, reemplazo, borrado, penalidades y continuidad." }
    ]
  },
  {
    id: "adopcion",
    title: "8. Adopción, cambio y capacidades",
    fields: [
      { name: "poblacion", label: "Población objetivo", type: "text", col: 4 },
      { name: "usuarios", label: "Usuarios estimados", type: "number", col: 4, min: 0 },
      { name: "frecuencia", label: "Frecuencia de uso", type: "select", col: 4, options: ["Eventual", "Mensual", "Semanal", "Diaria", "Continua / automatizada"] },
      { name: "adopcion", label: "Plan de adopción y formación", type: "textarea", col: 6 },
      { name: "skills", label: "Perfiles y capacidades requeridas", type: "textarea", col: 6, placeholder: "Administración, seguridad, datos, prompt engineering, MLOps/AgentOps, soporte." },
      { name: "cambio", label: "Impacto en procesos, roles y procedimientos", type: "textarea", col: 6 },
      { name: "criterios", label: "Criterios de éxito y abandono", type: "textarea", col: 6, placeholder: "Cuándo escalar, detener, corregir o retirar la iniciativa." }
    ]
  },
  {
    id: "riesgo",
    title: "9. Riesgo de uso de la iniciativa",
    notice: "Identifique riesgos derivados del uso, operación, adopción o dependencia de la iniciativa, incluso si la solución funciona técnicamente como fue diseñada.",
    fields: [
      { name: "riesgoInherente", label: "Nivel de riesgo inherente", type: "select", required: true, col: 4, options: ["Bajo", "Medio", "Alto", "Crítico"] },
      { name: "riesgoPiloto", label: "¿Requiere piloto controlado?", type: "select", col: 4, options: ["Sí", "No", "Por definir"] },
      { name: "riesgoHitl", label: "¿Requiere supervisión humana?", type: "select", col: 4, options: ["Obligatoria", "Configurable", "No", "Por definir"] },
      { name: "riesgoTipo", label: "Tipos de riesgo", type: "checkbox-group", col: 12, options: ["PCI", "Datos y privacidad", "Ciberseguridad", "Operativo", "Decisión automatizada", "Proveedor / lock-in", "Continuidad", "Regulatorio", "Reputacional"] },
      { name: "riesgoEscenarios", label: "Escenarios de riesgo y peor caso", type: "textarea", required: true, col: 6, placeholder: "Qué podría ocurrir, causa, proceso afectado y consecuencias." },
      { name: "riesgoExpuestos", label: "Procesos, datos, clientes o terceros expuestos", type: "textarea", col: 6 },
      { name: "riesgoControles", label: "Controles preventivos, detectivos y correctivos", type: "textarea", col: 6 },
      { name: "riesgoContingencia", label: "Plan de contingencia y mecanismo de detención", type: "textarea", col: 6 },
      { name: "riesgoResidual", label: "Riesgo residual", type: "select", col: 4, options: ["Bajo", "Medio", "Alto", "Crítico"] },
      { name: "riesgoResponsable", label: "Responsable del riesgo", type: "text", col: 4 },
      { name: "riesgoAceptacion", label: "Criterio de aceptación", type: "text", col: 4 }
    ]
  }
];

// Lista de campos obligatorios (derivada del esquema).
export const requiredTechnicalFields = technicalInitiativeSchema
  .flatMap((s) => s.fields)
  .filter((f) => f.required)
  .map((f) => f.name);

