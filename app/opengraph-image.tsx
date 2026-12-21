import { ImageResponse } from 'next/og';

export const alt = 'MoveiHub: Global Cinema Intelligence, Compare Studio & Legal Watch Hub';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 84px',
          background: 'linear-gradient(135deg, #070709 0%, #0F0F15 60%, #151310 100%)',
          color: '#F5F2EB',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Bespoke Monogram & Wordmark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <svg width="52" height="52" viewBox="0 0 36 36" fill="none">
            <path d="M4 30V6H10.2L18 17.3L25.8 6H32V30H26.6V14L18 26.5L9.4 14V30H4Z" fill="#F5F2EB" />
            <path d="M12.9 6H23.1L18 13.4L12.9 6Z" fill="#E5A93C" />
          </svg>
          <div style={{ display: 'flex', fontSize: 36, fontWeight: 800, letterSpacing: '-0.04em' }}>
            <span style={{ color: '#F5F2EB' }}>Movei</span>
            <span style={{ color: '#E5A93C', fontWeight: 600 }}>Hub</span>
          </div>
        </div>

        {/* Center Editorial Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-0.035em',
            }}
          >
            Cinema intelligence, comparison, and legal watch discovery.
          </div>
          <div style={{ fontSize: 24, color: '#A6A29A', lineHeight: 1.45 }}>
            Official trailers, regional streaming lookup, head-to-head title comparison, personal Taste DNA, and MoveiBot curation.
          </div>
        </div>

        {/* Minimal Footer Line */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(245,242,235,0.14)',
            paddingTop: '24px',
            fontSize: 18,
            color: '#E5A93C',
          }}
        >
          <span>moveihub.vercel.app</span>
          <span style={{ color: '#A6A29A' }}>Movies · Series · Compare · Watch Hub · MoveiBot</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
