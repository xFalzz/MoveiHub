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
          background: 'linear-gradient(135deg, #070709 0%, #101018 58%, #161412 100%)',
          color: '#F5F2EB',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 12,
              background: '#101015',
              border: '2px solid #E5A93C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 30,
              fontWeight: 800,
              color: '#E5A93C',
            }}
          >
            M
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-0.03em' }}>
              MoveiHub
            </span>
            <span style={{ fontSize: 15, color: '#A6A29A', letterSpacing: '0.16em' }}>
              GLOBAL CINEMA INTELLIGENCE
            </span>
          </div>
        </div>

        {/* Center Statement */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: '-0.035em',
            }}
          >
            Discover, compare, and curate world cinema with clarity.
          </div>
          <div style={{ fontSize: 24, color: '#A6A29A', lineHeight: 1.4 }}>
            Official trailers, regional legal streaming lookup, head-to-head title comparison, Taste DNA analytics, and MoveiBot Concierge.
          </div>
        </div>

        {/* Bottom Metadata Bar */}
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
