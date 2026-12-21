export const MAX_FILE_BYTES=1_048_576
export function normalizeProjectPath(v: unknown): string | null {
 if(typeof v!=='string'||!v.length||v.length>1024||v.includes('\\\\')||v.includes('\\0')||v.startsWith('/')) return null
 const parts=v.split('/')
 if(parts.some(p=>!p||p==='.'||p==='..'||p.trim()!==p)) return null
 return parts.join('/')
}
export function isValidProjectName(v: unknown): v is string { return typeof v==='string'&&v.trim().length>0&&v.trim().length<=80 }
