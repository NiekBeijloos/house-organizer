import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'
import { validateJSONManifest } from '../../src/services/imports/manifest'

describe('Furniture Template Validation', () => {
  it('should successfully validate the public furniture-template.json', () => {
    // Load the actual template file
    const templatePath = join(__dirname, '../../public/furniture-template.json')
    const templateText = readFileSync(templatePath, 'utf-8')
    const templateData = JSON.parse(templateText)

    // Validate the manifest
    const result = validateJSONManifest(templateData)

    // Assertions
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
    expect(result.items.length).toBeGreaterThan(0)

    // Verify each item has required fields
    result.items.forEach((item, index) => {
      expect(item.id, `Item ${index} should have id`).toBeTruthy()
      expect(item.name, `Item ${index} should have name`).toBeTruthy()
      
      // For L-shaped items, x_mm and y_mm are optional (derived from shapeConfig)
      if (item.shape !== 'L') {
        expect(item.x_mm, `Item ${index} should have x_mm`).toBeGreaterThan(0)
        expect(item.y_mm, `Item ${index} should have y_mm`).toBeGreaterThan(0)
      }
      
      expect(item.imageUrl, `Item ${index} should have imageUrl`).toBeTruthy()
      expect(Array.isArray(item.tags), `Item ${index} should have tags array`).toBe(true)
      
      // Verify shape field is present and valid
      expect(item.shape, `Item ${index} should have shape field`).toBeTruthy()
      expect(['rect', 'round', 'L'], `Item ${index} shape should be rect, round, or L`).toContain(item.shape)
      
      // Verify L-shaped items have shapeConfig
      if (item.shape === 'L') {
        expect(item.shapeConfig, `L-shaped item ${index} should have shapeConfig`).toBeDefined()
        expect(item.shapeConfig!.vertical_leg, `L-shaped item ${index} should have vertical_leg`).toBeDefined()
        expect(item.shapeConfig!.horizontal_leg, `L-shaped item ${index} should have horizontal_leg`).toBeDefined()
        expect(item.shapeConfig!.vertical_leg.x_mm, `L-shaped item ${index} vertical_leg should have x_mm`).toBeGreaterThan(0)
        expect(item.shapeConfig!.vertical_leg.y_mm, `L-shaped item ${index} vertical_leg should have y_mm`).toBeGreaterThan(0)
        expect(item.shapeConfig!.horizontal_leg.x_mm, `L-shaped item ${index} horizontal_leg should have x_mm`).toBeGreaterThan(0)
        expect(item.shapeConfig!.horizontal_leg.y_mm, `L-shaped item ${index} horizontal_leg should have y_mm`).toBeGreaterThan(0)
      }
      
      // Verify non-L-shaped items do not have shapeConfig
      if (item.shape !== 'L') {
        expect(item.shapeConfig, `Non-L-shaped item ${index} should not have shapeConfig`).toBeUndefined()
      }
    })

    // Log for debugging
    console.log(`✓ Template validated: ${result.items.length} items`)
    result.items.forEach(item => {
      if (item.shape === 'L') {
        console.log(`  - ${item.name} (L-shaped: ${item.shapeConfig?.horizontal_leg.x_mm}×${item.shapeConfig?.vertical_leg.y_mm}mm)`)
      } else {
        console.log(`  - ${item.name} (${item.x_mm}×${item.y_mm}mm)`)
      }
    })
  })

  it('should have all items with valid imageUrl format', () => {
    const templatePath = join(__dirname, '../../public/furniture-template.json')
    const templateText = readFileSync(templatePath, 'utf-8')
    const templateData = JSON.parse(templateText)
    const result = validateJSONManifest(templateData)

    expect(result.valid).toBe(true)

    // Check all imageUrls are valid HTTP/HTTPS URLs
    result.items.forEach((item) => {
      expect(
        item.imageUrl.startsWith('http://') || 
        item.imageUrl.startsWith('https://') || 
        item.imageUrl.startsWith('data:')
      ).toBe(true)
    })
  })

  it('should have reasonable furniture dimensions', () => {
    const templatePath = join(__dirname, '../../public/furniture-template.json')
    const templateText = readFileSync(templatePath, 'utf-8')
    const templateData = JSON.parse(templateText)
    const result = validateJSONManifest(templateData)

    expect(result.valid).toBe(true)

    // Verify dimensions are reasonable (not too small or absurdly large)
    result.items.forEach((item) => {
      // For L-shaped items, check shapeConfig dimensions instead
      if (item.shape === 'L' && item.shapeConfig) {
        // Min 100mm (10cm) for any dimension
        expect(item.shapeConfig.vertical_leg.x_mm).toBeGreaterThanOrEqual(100)
        expect(item.shapeConfig.vertical_leg.y_mm).toBeGreaterThanOrEqual(100)
        expect(item.shapeConfig.horizontal_leg.x_mm).toBeGreaterThanOrEqual(100)
        expect(item.shapeConfig.horizontal_leg.y_mm).toBeGreaterThanOrEqual(100)
        
        // Max 5000mm (5m) for dimensions (reasonable for furniture)
        expect(item.shapeConfig.vertical_leg.x_mm).toBeLessThanOrEqual(5000)
        expect(item.shapeConfig.vertical_leg.y_mm).toBeLessThanOrEqual(5000)
        expect(item.shapeConfig.horizontal_leg.x_mm).toBeLessThanOrEqual(5000)
        expect(item.shapeConfig.horizontal_leg.y_mm).toBeLessThanOrEqual(5000)
      } else {
        // For non-L-shaped items, check x_mm and y_mm
        expect(item.x_mm).toBeGreaterThanOrEqual(100)
        expect(item.y_mm).toBeGreaterThanOrEqual(100)

        // Max 5000mm (5m) for dimensions (reasonable for furniture)
        expect(item.x_mm).toBeLessThanOrEqual(5000)
        expect(item.y_mm).toBeLessThanOrEqual(5000)
      }
    })
  })

  it.skip('should successfully validate the public furniture-l-shape-template.json', () => {
    // This test is skipped as L-shaped furniture is now included in the main template
    // Load the L-shape template file
    const templatePath = join(__dirname, '../../public/furniture-l-shape-template.json')
    const templateText = readFileSync(templatePath, 'utf-8')
    const templateData = JSON.parse(templateText)

    // Validate the manifest
    const result = validateJSONManifest(templateData)

    // Assertions
    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
    expect(result.items.length).toBeGreaterThan(0)

    // Verify all items are L-shaped with valid shapeConfig
    result.items.forEach((item, index) => {
      expect(item.shape, `Item ${index} should have L shape`).toBe('L')
      expect(item.shapeConfig, `Item ${index} should have shapeConfig`).toBeDefined()
      
      const config = item.shapeConfig!
      expect(config.vertical_leg, `Item ${index} should have vertical_leg`).toBeDefined()
      expect(config.horizontal_leg, `Item ${index} should have horizontal_leg`).toBeDefined()
      
      // Verify leg dimensions are positive
      expect(config.vertical_leg.width, `Item ${index} vertical_leg width should be positive`).toBeGreaterThan(0)
      expect(config.vertical_leg.height, `Item ${index} vertical_leg height should be positive`).toBeGreaterThan(0)
      expect(config.horizontal_leg.width, `Item ${index} horizontal_leg width should be positive`).toBeGreaterThan(0)
      expect(config.horizontal_leg.height, `Item ${index} horizontal_leg height should be positive`).toBeGreaterThan(0)
      
      // Verify leg dimensions don't exceed outer bounds
      expect(config.vertical_leg.width, `Item ${index} vertical_leg width should not exceed x_mm`).toBeLessThanOrEqual(item.x_mm)
      expect(config.vertical_leg.height, `Item ${index} vertical_leg height should not exceed y_mm`).toBeLessThanOrEqual(item.y_mm)
      expect(config.horizontal_leg.width, `Item ${index} horizontal_leg width should not exceed x_mm`).toBeLessThanOrEqual(item.x_mm)
      expect(config.horizontal_leg.height, `Item ${index} horizontal_leg height should not exceed y_mm`).toBeLessThanOrEqual(item.y_mm)
    })

    // Log for debugging
    console.log(`✓ L-shape template validated: ${result.items.length} items`)
    result.items.forEach(item => {
      const v = item.shapeConfig!.vertical_leg
      const h = item.shapeConfig!.horizontal_leg
      console.log(`  - ${item.name}: V(${v.width}×${v.height}mm) H(${h.width}×${h.height}mm)`)
    })
  })

  it.skip('should have distinct shape types across templates', () => {
    // This test is skipped as L-shaped furniture is now included in the main template
    const mainTemplatePath = join(__dirname, '../../public/furniture-template.json')
    const lShapeTemplatePath = join(__dirname, '../../public/furniture-l-shape-template.json')
    
    const mainTemplateText = readFileSync(mainTemplatePath, 'utf-8')
    const lShapeTemplateText = readFileSync(lShapeTemplatePath, 'utf-8')
    
    const mainTemplateData = JSON.parse(mainTemplateText)
    const lShapeTemplateData = JSON.parse(lShapeTemplateText)
    
    const mainResult = validateJSONManifest(mainTemplateData)
    const lShapeResult = validateJSONManifest(lShapeTemplateData)
    
    expect(mainResult.valid).toBe(true)
    expect(lShapeResult.valid).toBe(true)
    
    // All items in L-shape template should be L-shaped
    lShapeResult.items.forEach(item => {
      expect(item.shape).toBe('L')
      expect(item.shapeConfig).toBeDefined()
    })
    
    // Main template should have mix of rect/round/L shapes
    const shapesInMain = new Set(mainResult.items.map(item => item.shape))
    expect(shapesInMain.size).toBeGreaterThan(1) // Should have multiple shape types
  })
})
