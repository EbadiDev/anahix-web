// Structured API error carrying the backend xerr code so UIs can branch on
// stable codes instead of parsing localized messages.
export class ApiError extends Error {
  readonly code: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

// Virtual Number (5SIM) error codes — keep in sync with server/pkg/xerr.
export const VN_ERROR_CODES = {
  DISABLED: 50001,
  PROVIDER_UNAVAILABLE: 50002,
  INVALID_SELECTION: 50003,
  OPERATOR_UNAVAILABLE: 50004,
  PRICE_CHANGED: 50005,
  INSUFFICIENT_WALLET: 50006,
  PROVIDER_NOT_CONFIGURED: 50007,
  PROVIDER_BALANCE_LOW: 50008,
  ORDER_NOT_FOUND: 50009,
  ORDER_INVALID_STATE: 50010,
  WALLET_DISABLED: 50011,
  PROVIDER_FAILED: 50012,
} as const

export function getErrorCode(err: unknown): number | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code?: unknown }).code
    return typeof code === 'number' ? code : undefined
  }
  return undefined
}
