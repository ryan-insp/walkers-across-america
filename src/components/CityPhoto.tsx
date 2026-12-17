type CityPhotoProps = {
  label?: string
  cityName: string
  photoUrl: string | null
  photographerName: string | null
  photographerUrl: string | null
}

export default function CityPhoto({
  label = 'Currently In',
  cityName,
  photoUrl,
  photographerName,
  photographerUrl,
}: CityPhotoProps) {
  if (!photoUrl) return null

  return (
    <section
      style={{
        maxWidth: 'var(--site-max)',
        margin: '0 auto',
        padding: '0 var(--site-gutter) 40px var(--site-gutter)',
      }}
    >
      <div className="section-label">
        {label}
      </div>

      <div
        style={{
          position: 'relative',
          borderRadius: 24,
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: '0 16px 40px rgba(0,0,0,0.24)',
          height: 320,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={cityName}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />

        {/* City name + attribution overlay — bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '48px 24px 20px 24px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 100%)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#F4F1EA',
              letterSpacing: '-0.02em',
            }}
          >
            {cityName}
          </span>

          {photographerName && (
            <a
              href={`${photographerUrl}?utm_source=walkers_across_america&utm_medium=referral`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 11,
                color: 'rgba(255,255,255,0.5)',
                textDecoration: 'none',
                letterSpacing: '0.02em',
              }}
            >
              Photo by {photographerName} / Unsplash
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
