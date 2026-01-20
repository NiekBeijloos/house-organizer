import { useState } from 'preact/hooks'
import type { UserFurnitureSet, FurnitureItem } from '../../models/furniture'
import { storageService } from '../../services/storage'
import { importFurnitureFromFile } from '../../services/imports/manifest'

interface FurnitureLibraryProps {
  onStartDrag: (furniture: FurnitureItem) => void
  onFurnitureSetsUpdated?: () => void
}

export function FurnitureLibrary({ onStartDrag, onFurnitureSetsUpdated }: FurnitureLibraryProps) {
  const [furnitureSets, setFurnitureSets] = useState<UserFurnitureSet[]>(
    storageService.getUserFurnitureSets()
  )
  const [isImporting, setIsImporting] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const handleFileImport = async (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    setIsImporting(true)
    setImportError(null)

    try {
      const result = await importFurnitureFromFile(file)
      
      if (!result.valid) {
        const errorMessages = result.errors.map(err => 
          err.line ? `Line ${err.line}: ${err.message}` : err.message
        ).join('\n')
        setImportError(errorMessages)
        return
      }

      // Create and save new furniture set
      const newSet: UserFurnitureSet = {
        id: crypto.randomUUID(),
        name: file.name.replace(/\.(json|csv)$/, ''),
        sourceFile: file.name,
        items: result.items,
        importedAt: new Date().toISOString(),
      }

      storageService.saveUserFurnitureSet(newSet)
      setFurnitureSets(storageService.getUserFurnitureSets())
      onFurnitureSetsUpdated?.()
      alert(`Successfully imported ${result.items.length} furniture items!`)
    } catch (error) {
      setImportError(`Import failed: ${(error as Error).message}`)
    } finally {
      setIsImporting(false)
      // Reset file input
      target.value = ''
    }
  }

  const handleDeleteSet = (setId: string) => {
    if (confirm('Are you sure you want to delete this furniture set?')) {
      storageService.deleteUserFurnitureSet(setId)
      setFurnitureSets(storageService.getUserFurnitureSets())
      onFurnitureSetsUpdated?.()
    }
  }

  const handleDragStart = (furniture: FurnitureItem) => {
    onStartDrag(furniture)
  }

  return (
    <div class="furniture-library">
      <h3>Furniture Library</h3>
      
      <div class="import-section">
        <input
          type="file"
          accept=".json,.csv"
          onChange={handleFileImport}
          disabled={isImporting}
          id="furniture-file-input"
          style={{ display: 'none' }}
        />
        <label for="furniture-file-input" class={`import-button ${isImporting ? 'disabled' : ''}`}>
          {isImporting ? 'Importing...' : 'Import Furniture (JSON/CSV)'}
        </label>
      </div>

      {importError && (
        <div class="error-message">
          <strong>Import Error:</strong>
          <pre>{importError}</pre>
        </div>
      )}

      <div class="furniture-sets">
        {furnitureSets.length === 0 ? (
          <p class="empty-state">No furniture sets imported yet. Import a JSON or CSV file to get started.</p>
        ) : (
          furnitureSets.map(set => (
            <div key={set.id} class="furniture-set">
              <div class="set-header">
                <h4>{set.name}</h4>
                <button 
                  class="delete-button"
                  onClick={() => handleDeleteSet(set.id)}
                  title="Delete furniture set"
                >
                  ×
                </button>
              </div>
              <p class="set-info">{set.items.length} items</p>
              
              <div class="furniture-items">
                {set.items.map(item => (
                  <div
                    key={item.id}
                    class="furniture-item"
                    draggable
                    onDragStart={() => handleDragStart(item)}
                  >
                    {item.imageUrl && (
                      <img src={item.imageUrl} alt={item.name} class="item-image" />
                    )}
                    <div class="item-info">
                      <div class="item-name">{item.name}</div>
                      <div class="item-dimensions">
                        {item.width_mm}mm × {item.depth_mm}mm
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .furniture-library {
          background: #f9f9f9;
          border-left: 1px solid #ddd;
          padding: 1rem;
          height: 100%;
          overflow-y: auto;
        }
        .furniture-library h3 {
          margin-top: 0;
          margin-bottom: 1rem;
        }
        .import-section {
          margin-bottom: 1rem;
        }
        .import-button {
          display: block;
          width: 100%;
          padding: 0.75rem;
          background-color: #4CAF50;
          color: white;
          text-align: center;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: background-color 0.3s;
        }
        .import-button:hover:not(.disabled) {
          background-color: #45a049;
        }
        .import-button.disabled {
          background-color: #ccc;
          cursor: not-allowed;
        }
        .error-message {
          background: #ffebee;
          border: 1px solid #f44336;
          border-radius: 4px;
          padding: 0.75rem;
          margin-bottom: 1rem;
        }
        .error-message strong {
          display: block;
          margin-bottom: 0.5rem;
          color: #c62828;
        }
        .error-message pre {
          margin: 0;
          white-space: pre-wrap;
          font-size: 0.875rem;
          color: #d32f2f;
        }
        .empty-state {
          text-align: center;
          color: #666;
          padding: 2rem 1rem;
          font-style: italic;
        }
        .furniture-sets {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .furniture-set {
          background: white;
          border: 1px solid #ddd;
          border-radius: 4px;
          padding: 1rem;
        }
        .set-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }
        .set-header h4 {
          margin: 0;
          font-size: 1rem;
        }
        .delete-button {
          background: #f44336;
          color: white;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          cursor: pointer;
          font-size: 1.25rem;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .delete-button:hover {
          background: #d32f2f;
        }
        .set-info {
          margin: 0 0 0.75rem 0;
          font-size: 0.875rem;
          color: #666;
        }
        .furniture-items {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .furniture-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem;
          background: #f5f5f5;
          border: 1px solid #e0e0e0;
          border-radius: 4px;
          cursor: grab;
          transition: all 0.2s;
        }
        .furniture-item:hover {
          background: #eeeeee;
          border-color: #4CAF50;
        }
        .furniture-item:active {
          cursor: grabbing;
        }
        .item-image {
          width: 40px;
          height: 40px;
          object-fit: contain;
          border-radius: 2px;
        }
        .item-info {
          flex: 1;
        }
        .item-name {
          font-weight: 500;
          font-size: 0.875rem;
          margin-bottom: 0.25rem;
        }
        .item-dimensions {
          font-size: 0.75rem;
          color: #666;
        }
      `}</style>
    </div>
  )
}
