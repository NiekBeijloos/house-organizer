import { h } from 'preact'
import { useRef } from 'preact/hooks'

type Props = {
  onUpload: (payload: { sourceImage: string; widthPx: number; heightPx: number }) => void
}

export default function FloorplanUploader({ onUpload }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  function handleFile(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files && input.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const src = String(reader.result)
      const img = new Image()
      img.onload = () => {
        onUpload({ sourceImage: src, widthPx: img.width, heightPx: img.height })
      }
      img.src = src
    }
    reader.readAsDataURL(file)
  }

  return (
    <div>
      <label style={{ display: 'block', marginBottom: 8 }}>
        Upload floorplan image
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} />
      </label>
    </div>
  )
}
