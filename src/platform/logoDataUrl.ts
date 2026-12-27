export function logoDataUrl(bytes: readonly number[]): string {
  const startsWith = (...signature: number[]) => signature.every((value, index) => bytes[index] === value)
  const mime = startsWith(137, 80, 78, 71, 13, 10, 26, 10) ? 'image/png'
    : startsWith(255, 216, 255) ? 'image/jpeg'
    : startsWith(71, 73, 70, 56, 55, 97) || startsWith(71, 73, 70, 56, 57, 97) ? 'image/gif'
    : startsWith(82, 73, 70, 70) && bytes.slice(8, 12).join(',') === '87,69,66,80' ? 'image/webp'
    : undefined
  if (!mime) throw new Error('Format logo harus PNG, JPG, WEBP, atau GIF.')
  if (bytes.length > 2 * 1024 * 1024) throw new Error('Ukuran logo melebihi batas 2 MB.')
  let binary = ''
  for (let start = 0; start < bytes.length; start += 0x8000) binary += String.fromCharCode(...bytes.slice(start, start + 0x8000))
  return `data:${mime};base64,${btoa(binary)}`
}
