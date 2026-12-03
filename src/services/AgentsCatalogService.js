// AgentsCatalogService — lee el catalogo (JSON generado desde Excel) desde S3/CloudFront.
import { getConfig } from "@/config";

export const agentsCatalogService = {
  /** @returns {Promise<import("../types/models").Agent[]>} */
  async getCatalog() {
    const res = await fetch(getConfig().agentsCatalogUrl);
    if (!res.ok) throw new Error("No se pudo cargar el catálogo de agentes");
    return res.json();
  }
};
