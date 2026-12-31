import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const BRAND_BLUE = '#074b7a'

export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), 'public', 'logo-icon.png'))
  const logoDataUrl = `data:image/png;base64,${logo.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#fafafa',
          padding: '0 80px',
        }}>
        <img src={logoDataUrl} width={260} height={260} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 56 }}>
          <div style={{ fontSize: 68, fontWeight: 700, color: BRAND_BLUE }}>ARM JS Library</div>
          <div style={{ fontSize: 32, color: '#44546a', marginTop: 16, maxWidth: 760 }}>
            A lightweight, MobX-powered API resource manager for JavaScript
          </div>
        </div>
      </div>
    ),
    { ...size },
  )
}
