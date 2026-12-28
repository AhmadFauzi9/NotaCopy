/** Current records win as complete aggregates; never merge old invoice children. */
export function mergeRestoreRecords<T extends {id:string}>(current:readonly T[],backup:readonly T[]):T[]{
  const ids=new Set(current.map(record=>record.id))
  return structuredClone([...current,...backup.filter(record=>{if(ids.has(record.id))return false;ids.add(record.id);return true})])
}
