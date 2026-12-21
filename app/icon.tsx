import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#070709',
          borderRadius: '7px',
          border: '1.5px solid #E5A93C',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 19,
            fontWeight: 800,
            color: '#F5F2EB',
            letterSpacing: '-0.04em',
          }}
        >
          M
        </div>
      </div>
    ),
    { ...size }
  );
}
