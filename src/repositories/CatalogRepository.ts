import type { PaperSize, Service } from '../domain/models'
export interface CatalogData { services: Service[]; paperSizes: PaperSize[]; defaultGoodsVersion?:number }
export interface CatalogRepository { list(): CatalogData | Promise<CatalogData>; save(data: CatalogData): CatalogData | Promise<CatalogData>; reset(): CatalogData | Promise<CatalogData> }
