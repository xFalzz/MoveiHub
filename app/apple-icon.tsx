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
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(145deg, #0B0B0F 0%, #070709 100%)',
          borderRadius: '40px',
        }}
      >
        <svg width="118" height="118" viewBox="0 0 36 36" fill="none">
          <path d="M4 30V6H10.2L18 17.3L25.8 6H32V30H26.6V14L18 26.5L9.4 14V30H4Z" fill="#F5F2EB" />
          <path d="M12.9 6H23.1L18 13.4L12.9 6Z" fill="#E5A93C" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
