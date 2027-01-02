import { completePaperSizes } from '../../domain/paperSizes'
import {registerDefaultGoods} from '../../domain/defaultGoods'
import type { CatalogData, CatalogRepository } from '../CatalogRepository'
import { paperSizes, services, updateUntouchedDemoService } from './data'
const key='notacopy-demo-catalog-v1'
const seed=():CatalogData=>registerDefaultGoods({services:structuredClone(services),paperSizes:completePaperSizes(structuredClone(paperSizes))})
export class MockCatalogRepository implements CatalogRepository {
 list(){try{const raw=localStorage.getItem(key);if(raw){const parsed=JSON.parse(raw) as CatalogData;if(Array.isArray(parsed.services)&&Array.isArray(parsed.paperSizes))return registerDefaultGoods({...parsed,services:parsed.services.map(updateUntouchedDemoService),paperSizes:completePaperSizes(parsed.paperSizes)})}}catch{/* Data demo invalid: kembali ke seed */}return seed()}
 save(data:CatalogData){localStorage.setItem(key,JSON.stringify(data));return structuredClone(data)}
 reset(){localStorage.removeItem(key);return seed()}
}
