// The same checks as in the FastAPI project
const toNumber = (ip: string): number | null => {
  const parts = ip.trim().split('.')
  if (parts.length !== 4) return null
  const bytes = parts.map((part) => (/^\d{1,3}$/.test(part) ? +part : 256))
  if (bytes.some((byte) => byte > 255)) return null
  return bytes.reduce((acc, byte) => acc * 256 + byte, 0)
}

export const subnetError = (ip: string, mask: number): string | null => {
  const address = toNumber(ip)
  if (address === null || !(mask >= 0 && mask <= 32)) return 'Invalid subnet'
  return address % 2 ** (32 - mask) === 0
    ? null
    : 'Subnet IP must be the network address, for example 10.8.4.0'
}

export const clientIpError = (
  ip: string,
  subnetIp: string,
  mask: number
): string | null => {
  const address = toNumber(ip)
  const network = toNumber(subnetIp)
  if (address === null || network === null) return 'Invalid IP address'
  const size = 2 ** (32 - mask)
  if (address < network || address >= network + size)
    return `Client IP is not within ${subnetIp}/${mask}`
  if (address === network) return 'Client IP cannot be the network address'
  if (address === network + size - 1)
    return 'Client IP cannot be the broadcast address'
  return null
}
