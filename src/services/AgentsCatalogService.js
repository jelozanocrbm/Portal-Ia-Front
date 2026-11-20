// AgentsCatalogService — lee el catalogo (JSON generado desde Excel) desde S3/CloudFront.
export const agentsCatalogService = {
  /** @returns {Promise<import("../types/models").Agent[]>} */
  async getCatalog() {
    const url = import.meta.env.VITE_AGENTS_CATALOG_URL || "/data/agents-catalog.json";
    const res = await fetch(url);
    if (!res.ok) throw new Error("No se pudo cargar el catálogo de agentes");
    return res.json();
  }
};
