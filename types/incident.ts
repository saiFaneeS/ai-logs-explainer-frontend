export type IncidentLog = {
  id: string

  productId: string
  appId: string
  clientId: string

  service: string
  requestId?: string

  error: string
  errorCategory: string
  severity: "low" | "medium" | "high"

  dateTime: string

  solution?: string
  resolved: boolean
}
