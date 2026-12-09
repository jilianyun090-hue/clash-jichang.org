export type EvidenceStatus =
  | 'tls_and_source_checked'
  | 'source_record_only'
  | 'pending_review'
  | 'flagged_security'
  | 'defunct_runaway'
  | 'high_risk_warning'

export type BillingCycle = 'monthly' | 'annual' | 'one_time' | 'trial' | 'unknown'

export interface ProviderPlan {
  id: string
  name: string
  price: number | null
  currency: 'CNY' | null
  billingCycle: BillingCycle
  actualPayment: number | null
  monthlyEquivalent: number | null
  trafficGb: number | null
  trafficCycle: 'monthly_reset' | 'annual_pool' | 'one_time_permanent' | 'trial' | null
  multiplier: number | null
  deviceLimit: string | null
  speedLimitMbps: number | null
  lineType: string | null
  protocols: string[]
  notes: string | null
  evidenceStatus: 'reference_unverified' | 'historical_risk_record'
}

export interface EvidenceEntry {
  date: string
  type: 'reference_snapshot' | 'tls_probe' | 'external_search' | 'conflict_note' | 'risk_alert'
  summary: string
  sourceUrl: string | null
}

export interface ProviderRecord {
  slug: string
  codeId: string
  name: string
  aliases: string[]
  displayOrder: number
  placement: 'sponsored' | 'directory'
  logoUrl: string | null
  registrationUrl: string
  inviteCode: string | null
  verificationDate: string
  source: string
  evidenceStatus: EvidenceStatus
  publishLink: boolean
  safetyFlags: string[]
  riskLevel: 'normal' | 'caution' | 'high_risk' | 'defunct'
  couponCode: string | null
  couponNote: string | null
  lineArchitecture: string | null
  protocols: string[]
  deviceLimit: string | null
  multiplierDefault: number | null
  unlockClaimsRaw: string[]
  summaryNeutral: string
  plans: ProviderPlan[]
  lowestMonthlyPrice: number | null
  lowestAnnualMonthlyEquivalent: number | null
  hasOneTimePack: boolean
  hasTrial: boolean
  conflicts: string[]
  evidenceLedger: EvidenceEntry[]
  tlsProbeSummary: {
    checkedAt: string | null
    reachable: boolean | null
    statusCode: number | null
    certIssuer: string | null
    certValidTo: string | null
    redirectLocation: string | null
  } | null
}
