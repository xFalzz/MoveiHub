import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#070709',
          borderRadius: '38px',
          border: '4px solid #E5A93C',
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            background: '#E5A93C',
            transform: 'rotate(45deg)',
            marginBottom: 8,
          }}
        />
        <div
          style={{
            fontSize: 82,
            fontWeight: 800,
            color: '#F5F2EB',
            lineHeight: 1,
            letterSpacing: '-0.05em',
          }}
        >
          M
        </div>
      </div>
    ),
    { ...size }
  );
}
