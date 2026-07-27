export type UserSummary = {
  id: string
  username: string
  email: string
  firstName: string | null
  lastName: string | null
  displayName: string | null
  isVerifiedOrganization: boolean
  createdAt: string
}

export type EventSummary = {
  id: string
  creatorId: string | null
  title: string
  description: string | null
  startTime: string
  endTime: string
  privacyLevel: string
}
