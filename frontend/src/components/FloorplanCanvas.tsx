import { h } from 'preact'

type Props = {
  src: string
  widthPx: number
  heightPx: number
}

export default function FloorplanCanvas({ src }: Props) {
  return (
    <div style={{ width: 600, height: 400, border: '1px solid #ccc', overflow: 'auto' }}>
      <img src={src} alt="floorplan" style={{ maxWidth: '100%', display: 'block' }} />
    </div>
  )
}
