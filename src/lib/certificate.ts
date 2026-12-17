// Shared copy for the finisher certificate (page + downloadable image)

export const CERT_NAME = 'Ryan'

export function certDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  })
}
