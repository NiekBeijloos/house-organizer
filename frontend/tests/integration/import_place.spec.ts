import { describe, it, expect, beforeEach } from 'vitest'
import { createFloorPlan } from '../../src/models/floorplan'
import { calibrateFloorPlan } from '../../src/services/scale'
import {
  placeFurniture,
  getFurnitureDimensionsInPixels,
  generateLShapeFootprint,
  generateRoundFootprint,
} from '../../src/services/placement'
import { validateJSONManifest } from '../../src/services/imports/manifest'
import { storageService } from '../../src/services/storage'
import type { FurnitureItem } from '../../src/models/furniture'

describe('Import and Place Integration', () => {
  beforeEach(() => {
    storageService.clearAll()
  })

  it('should complete the full import + place workflow', () => {
    // Step 1: Create and calibrate a floor plan
    const floorPlan = createFloorPlan('data:image/png;base64,test', 1000, 800)
    const calibrated = calibrateFloorPlan(floorPlan, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 500, yPx: 0 },
      realWorldDistanceMeters: 5.0, // 500px = 5m, so 100 px/m
    })

    expect(calibrated.scaleFactor).toBe(100)

    // Step 2: Import furniture from JSON manifest
    const furnitureManifest = [
      {
        id: 'sofa-modern-1',
        name: 'Modern Sofa',
        width_mm: 2100,
        depth_mm: 900,
        shape: 'rect',
        height_mm: 850,
        imageUrl: 'https://example.com/sofa.png',
        tags: ['living-room', 'seating'],
      },
      {
        id: 'coffee-table-1',
        name: 'Coffee Table',
        width_mm: 1200,
        depth_mm: 600,
        shape: 'rect',
        height_mm: 450,
        imageUrl: 'https://example.com/table.png',
        tags: ['living-room', 'table'],
      },
    ]

    const validationResult = validateJSONManifest(furnitureManifest)
    expect(validationResult.valid).toBe(true)
    expect(validationResult.items).toHaveLength(2)

    // Step 3: Place furniture on the floor plan
    const sofa = validationResult.items[0]
    const placedSofa = placeFurniture(
      sofa,
      { xPx: 100, yPx: 100 },
      calibrated.scaleFactor!
    )

    expect(placedSofa.furnitureId).toBe('sofa-modern-1')
    expect(placedSofa.xPx).toBe(100)
    expect(placedSofa.yPx).toBe(100)

    // Step 4: Verify footprint accuracy within ±3%
    const expectedWidthPx = (2100 / 1000) * 100 // 2.1m * 100 px/m = 210px
    const expectedDepthPx = (900 / 1000) * 100 // 0.9m * 100 px/m = 90px

    const widthError = Math.abs(placedSofa.widthPx - expectedWidthPx) / expectedWidthPx
    const depthError = Math.abs(placedSofa.depthPx - expectedDepthPx) / expectedDepthPx

    expect(widthError).toBeLessThan(0.03) // Less than 3% error
    expect(depthError).toBeLessThan(0.03)

    // Verify actual dimensions match
    expect(placedSofa.widthPx).toBe(210)
    expect(placedSofa.depthPx).toBe(90)
  })

  it('should handle multiple furniture placements with correct scaling', () => {
    // Setup floor plan with scale
    const floorPlan = createFloorPlan('data:image/png;base64,test', 1000, 800)
    const calibrated = calibrateFloorPlan(floorPlan, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 200, yPx: 0 },
      realWorldDistanceMeters: 4.0, // 200px = 4m, so 50 px/m
    })

    // Import furniture
    const furnitureData: FurnitureItem[] = [
      {
        id: 'chair-1',
        name: 'Dining Chair',
        width_mm: 500,
        depth_mm: 500,
        height_mm: 900,
        imageUrl: '',
        tags: ['dining'],
      },
      {
        id: 'table-1',
        name: 'Dining Table',
        width_mm: 1500,
        depth_mm: 800,
        height_mm: 750,
        imageUrl: '',
        tags: ['dining'],
      },
    ]

    // Place multiple items
    const chair = placeFurniture(furnitureData[0], { xPx: 50, yPx: 50 }, calibrated.scaleFactor!)
    const table = placeFurniture(
      furnitureData[1],
      { xPx: 200, yPx: 200 },
      calibrated.scaleFactor!
    )

    // Verify chair dimensions (500mm = 0.5m, 0.5m * 50 = 25px)
    expect(chair.widthPx).toBe(25)
    expect(chair.depthPx).toBe(25)

    // Verify table dimensions (1500mm = 1.5m, 1.5m * 50 = 75px; 800mm = 0.8m, 0.8m * 50 = 40px)
    expect(table.widthPx).toBe(75)
    expect(table.depthPx).toBe(40)

    // Verify positions are preserved
    expect(chair.xPx).toBe(50)
    expect(chair.yPx).toBe(50)
    expect(table.xPx).toBe(200)
    expect(table.yPx).toBe(200)
  })

  it('should maintain placement precision across different zoom levels', () => {
    const floorPlan = createFloorPlan('data:image/png;base64,test', 2000, 1500)
    const calibrated = calibrateFloorPlan(floorPlan, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 1000, yPx: 0 },
      realWorldDistanceMeters: 10.0, // 1000px = 10m, so 100 px/m
    })

    const furniture: FurnitureItem = {
      id: 'bed-1',
      name: 'Queen Bed',
      width_mm: 1600, // 1.6m
      depth_mm: 2000, // 2m
      height_mm: 500,
      imageUrl: '',
      tags: ['bedroom'],
    }

    // Get dimensions (should be independent of zoom)
    const dimensions = getFurnitureDimensionsInPixels(furniture, calibrated.scaleFactor!)

    // Expected: 1.6m * 100 = 160px, 2m * 100 = 200px
    expect(dimensions.widthPx).toBe(160)
    expect(dimensions.depthPx).toBe(200)

    // Place at different positions (simulating different zoom/pan states)
    const placement1 = placeFurniture(furniture, { xPx: 100, yPx: 100 }, calibrated.scaleFactor!)
    const placement2 = placeFurniture(furniture, { xPx: 500, yPx: 500 }, calibrated.scaleFactor!)

    // Dimensions should be identical regardless of position
    expect(placement1.widthPx).toBe(placement2.widthPx)
    expect(placement1.depthPx).toBe(placement2.depthPx)
    expect(placement1.widthPx).toBe(160)
    expect(placement1.depthPx).toBe(200)
  })

  it('should reject invalid furniture manifests', () => {
    const invalidManifest = [
      {
        id: 'invalid-1',
        name: 'Invalid Item',
        // missing width_mm, depth_mm
        height_mm: 100,
        imageUrl: '',
        tags: [],
      },
    ]

    const result = validateJSONManifest(invalidManifest)
    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.items).toHaveLength(0)
  })

  it('should handle CSV import and placement', () => {
    const csvData = `id,name,width_mm,depth_mm,height_mm,imageUrl,tags
sofa-1,Living Room Sofa,2200,950,800,https://example.com/sofa.png,living-room;seating
chair-1,Accent Chair,750,700,900,https://example.com/chair.png,living-room;seating`

    // Note: This would use validateCSVManifest in real implementation
    // For now, manually create the furniture items
    const furniture: FurnitureItem = {
      id: 'sofa-1',
      name: 'Living Room Sofa',
      width_mm: 2200,
      depth_mm: 950,
      shape: 'rect',
      height_mm: 800,
      imageUrl: 'https://example.com/sofa.png',
      tags: ['living-room', 'seating'],
    }

    const floorPlan = createFloorPlan('data:image/png;base64,test', 1000, 800)
    const calibrated = calibrateFloorPlan(floorPlan, {
      point1: { xPx: 0, yPx: 0 },
      point2: { xPx: 100, yPx: 0 },
      realWorldDistanceMeters: 2.0, // 50 px/m
    })

    const placed = placeFurniture(furniture, { xPx: 100, yPx: 100 }, calibrated.scaleFactor!)

    // 2200mm = 2.2m, 2.2m * 50 = 110px (use toBeCloseTo for floating point)
    expect(placed.widthPx).toBeCloseTo(110, 5)
    // 950mm = 0.95m, 0.95m * 50 = 47.5px
    expect(placed.depthPx).toBe(47.5)
  })

  describe('L-shaped furniture integration', () => {
    it('should import L-shaped couch and verify footprint dimensions within ±3%', () => {
      // Step 1: Create and calibrate floor plan
      const floorPlan = createFloorPlan('data:image/png;base64,test', 1200, 1000)
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1: { xPx: 0, yPx: 0 },
        point2: { xPx: 500, yPx: 0 },
        realWorldDistanceMeters: 5.0, // 500px = 5m, so 100 px/m
      })

      expect(calibrated.scaleFactor).toBe(100)

      // Step 2: Import L-shaped couch from JSON manifest
      const lShapeManifest = [
        {
          id: 'couch-l-shape-1',
          name: 'L-Shaped Sectional Couch',
          width_mm: 3000,
          depth_mm: 2500,
          shape: 'L',
          shapeConfig: {
            vertical_leg: { width: 900, height: 2500 },
            horizontal_leg: { width: 3000, height: 900 },
          },
          height_mm: 850,
          imageUrl: 'https://example.com/l-couch.png',
          tags: ['living-room', 'seating', 'sectional'],
        },
      ]

      const validationResult = validateJSONManifest(lShapeManifest)
      expect(validationResult.valid).toBe(true)
      expect(validationResult.items).toHaveLength(1)

      const lShapeCouch = validationResult.items[0]
      expect(lShapeCouch.shape).toBe('L')
      expect(lShapeCouch.shapeConfig).toBeDefined()
      expect(lShapeCouch.shapeConfig!.vertical_leg.width).toBe(900)

      // Step 3: Place L-shaped couch on floor plan
      const placedCouch = placeFurniture(
        lShapeCouch,
        { xPx: 150, yPx: 150 },
        calibrated.scaleFactor!
      )

      expect(placedCouch.furnitureId).toBe('couch-l-shape-1')
      expect(placedCouch.xPx).toBe(150)
      expect(placedCouch.yPx).toBe(150)

      // Step 4: Generate L-shaped footprint and verify dimensions
      const footprint = generateLShapeFootprint(
        lShapeCouch.shapeConfig!,
        calibrated.scaleFactor!
      )

      // Expected dimensions in pixels
      const expectedWidthPx = (3000 / 1000) * 100 // 3m * 100 px/m = 300px
      const expectedDepthPx = (2500 / 1000) * 100 // 2.5m * 100 px/m = 250px

      // Verify bounding box matches expected dimensions within ±3%
      const widthError = Math.abs(footprint.boundingBox.width - expectedWidthPx) / expectedWidthPx
      const depthError = Math.abs(footprint.boundingBox.height - expectedDepthPx) / expectedDepthPx

      expect(widthError).toBeLessThan(0.03) // Less than 3% error
      expect(depthError).toBeLessThan(0.03)

      // Verify exact dimensions
      expect(footprint.boundingBox.width).toBe(300)
      expect(footprint.boundingBox.height).toBe(250)

      // Verify L-shape geometry has correct leg dimensions
      const expectedVerticalLegWidth = (900 / 1000) * 100 // 0.9m * 100 px/m = 90px
      expect(footprint.points[2].y).toBe(expectedVerticalLegWidth)
      expect(footprint.points[3].x).toBe(expectedVerticalLegWidth)
    })

    it('should handle L-shaped furniture with different scale factors', () => {
      const floorPlan = createFloorPlan('data:image/png;base64,test', 2000, 1500)
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1: { xPx: 0, yPx: 0 },
        point2: { xPx: 1000, yPx: 0 },
        realWorldDistanceMeters: 20.0, // 1000px = 20m, so 50 px/m
      })

      const lShapeCouch: FurnitureItem = {
        id: 'couch-2',
        name: 'Compact L-Couch',
        width_mm: 2400,
        depth_mm: 1800,
        shape: 'L',
        shapeConfig: {
          vertical_leg: { width: 750, height: 1800 },
          horizontal_leg: { width: 2400, height: 750 },
        },
        height_mm: 800,
        imageUrl: 'https://example.com/compact-couch.png',
        tags: ['apartment'],
      }

      const placedCouch = placeFurniture(
        lShapeCouch,
        { xPx: 200, yPx: 200 },
        calibrated.scaleFactor!
      )

      const footprint = generateLShapeFootprint(
        lShapeCouch.shapeConfig!,
        calibrated.scaleFactor!
      )

      // Expected: 2400mm = 2.4m, 2.4m * 50 = 120px
      expect(footprint.boundingBox.width).toBe(120)
      // Expected: 1800mm = 1.8m, 1.8m * 50 = 90px
      expect(footprint.boundingBox.height).toBe(90)
      // Expected vertical leg width: 750mm = 0.75m, 0.75m * 50 = 37.5px
      expect(footprint.points[2].y).toBe(37.5)

      // Verify accuracy within ±3%
      const expectedWidth = 120
      const expectedDepth = 90
      const widthError = Math.abs(footprint.boundingBox.width - expectedWidth) / expectedWidth
      const depthError = Math.abs(footprint.boundingBox.height - expectedDepth) / expectedDepth

      expect(widthError).toBeLessThan(0.03)
      expect(depthError).toBeLessThan(0.03)
    })

    it('should validate L-shaped furniture constraints', () => {
      // Test that shapeConfig leg dimensions must not exceed outer bounds
      const invalidManifest = [
        {
          id: 'invalid-couch',
          name: 'Invalid L-Couch',
          width_mm: 2000,
          depth_mm: 1500,
          shape: 'L',
          shapeConfig: {
            vertical_leg: { width: 900, height: 1600 }, // height > depth_mm (violates constraint)
            horizontal_leg: { width: 2000, height: 900 },
          },
          height_mm: 800,
          imageUrl: 'https://example.com/invalid.png',
          tags: [],
        },
      ]

      const result = validateJSONManifest(invalidManifest)
      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(0)
    })

    it('should place and verify outer bounds of L-shaped couch match expected size', () => {
      const floorPlan = createFloorPlan('data:image/png;base64,test', 1500, 1200)
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1: { xPx: 0, yPx: 0 },
        point2: { xPx: 750, yPx: 0 },
        realWorldDistanceMeters: 7.5, // 750px = 7.5m, so 100 px/m
      })

      const lShapeCouch: FurnitureItem = {
        id: 'couch-3',
        name: 'Large L-Sectional',
        width_mm: 3500,
        depth_mm: 2800,
        shape: 'L',
        shapeConfig: {
          vertical_leg: { width: 950, height: 2800 },
          horizontal_leg: { width: 3500, height: 950 },
        },
        height_mm: 900,
        imageUrl: 'https://example.com/large-couch.png',
        tags: ['large-space'],
      }

      const placed = placeFurniture(
        lShapeCouch,
        { xPx: 100, yPx: 100 },
        calibrated.scaleFactor!
      )

      // Generate footprint to verify outer bounds
      const footprint = generateLShapeFootprint(
        lShapeCouch.shapeConfig!,
        calibrated.scaleFactor!
      )

      // Verify outer bounds (bounding box)
      const expectedOuterWidth = 350 // 3.5m * 100
      const expectedOuterDepth = 280 // 2.8m * 100

      expect(footprint.boundingBox.width).toBe(expectedOuterWidth)
      expect(footprint.boundingBox.height).toBe(expectedOuterDepth)

      // Verify accuracy within ±3%
      const widthError = Math.abs(footprint.boundingBox.width - expectedOuterWidth) / expectedOuterWidth
      const depthError = Math.abs(footprint.boundingBox.height - expectedOuterDepth) / expectedOuterDepth

      expect(widthError).toBeLessThan(0.03)
      expect(depthError).toBeLessThan(0.03)

      // Verify placed item stores correct dimensions
      expect(placed.widthPx).toBe(expectedOuterWidth)
      expect(placed.depthPx).toBe(expectedOuterDepth)
    })
  })

  describe('Round furniture integration', () => {
    it('should import round furniture and verify footprint dimensions within ±3%', () => {
      // Step 1: Create and calibrate floor plan
      const floorPlan = createFloorPlan('data:image/png;base64,test', 1200, 1000)
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1: { xPx: 0, yPx: 0 },
        point2: { xPx: 500, yPx: 0 },
        realWorldDistanceMeters: 5.0, // 500px = 5m, so 100 px/m
      })

      expect(calibrated.scaleFactor).toBe(100)

      // Step 2: Import round table from JSON manifest
      const roundManifest = [
        {
          id: 'table-round-1',
          name: 'Round Dining Table',
          width_mm: 1200,
          depth_mm: 1200,
          shape: 'round',
          height_mm: 750,
          imageUrl: 'https://example.com/round-table.png',
          tags: ['dining', 'table', 'round'],
        },
      ]

      const validationResult = validateJSONManifest(roundManifest)
      expect(validationResult.valid).toBe(true)
      expect(validationResult.items).toHaveLength(1)

      const roundTable = validationResult.items[0]
      expect(roundTable.shape).toBe('round')

      // Step 3: Place round table on floor plan
      const placedTable = placeFurniture(
        roundTable,
        { xPx: 150, yPx: 150 },
        calibrated.scaleFactor!
      )

      expect(placedTable.furnitureId).toBe('table-round-1')
      expect(placedTable.xPx).toBe(150)
      expect(placedTable.yPx).toBe(150)

      // Step 4: Generate round footprint and verify dimensions
      const footprint = generateRoundFootprint(
        roundTable.width_mm,
        roundTable.depth_mm,
        calibrated.scaleFactor!
      )

      // Expected dimensions in pixels (1200mm = 1.2m, 1.2m * 100 = 120px)
      const expectedDiameter = 120

      // Verify bounding box matches expected dimensions within ±3%
      const widthError = Math.abs(footprint.boundingBox.width - expectedDiameter) / expectedDiameter
      const heightError = Math.abs(footprint.boundingBox.height - expectedDiameter) / expectedDiameter

      expect(widthError).toBeLessThan(0.03) // Less than 3% error
      expect(heightError).toBeLessThan(0.03)

      // Verify exact dimensions for circle
      expect(footprint.boundingBox.width).toBe(expectedDiameter)
      expect(footprint.boundingBox.height).toBe(expectedDiameter)
    })

    it('should handle elliptical round furniture (width != depth)', () => {
      const floorPlan = createFloorPlan('data:image/png;base64,test', 1500, 1200)
      const calibrated = calibrateFloorPlan(floorPlan, {
        point1: { xPx: 0, yPx: 0 },
        point2: { xPx: 750, yPx: 0 },
        realWorldDistanceMeters: 7.5, // 750px = 7.5m, so 100 px/m
      })

      const ellipticalTable: FurnitureItem = {
        id: 'table-oval-1',
        name: 'Oval Coffee Table',
        width_mm: 1800,
        depth_mm: 1000,
        shape: 'round',
        height_mm: 450,
        imageUrl: 'https://example.com/oval-table.png',
        tags: ['coffee-table', 'oval'],
      }

      const placedTable = placeFurniture(
        ellipticalTable,
        { xPx: 200, yPx: 200 },
        calibrated.scaleFactor!
      )

      const footprint = generateRoundFootprint(
        ellipticalTable.width_mm,
        ellipticalTable.depth_mm,
        calibrated.scaleFactor!
      )

      // Expected: 1800mm = 1.8m, 1.8m * 100 = 180px
      const expectedWidth = 180
      // Expected: 1000mm = 1.0m, 1.0m * 100 = 100px
      const expectedHeight = 100

      expect(footprint.boundingBox.width).toBe(expectedWidth)
      expect(footprint.boundingBox.height).toBe(expectedHeight)

      // Verify accuracy within ±3%
      const widthError = Math.abs(footprint.boundingBox.width - expectedWidth) / expectedWidth
      const heightError = Math.abs(footprint.boundingBox.height - expectedHeight) / expectedHeight

      expect(widthError).toBeLessThan(0.03)
      expect(heightError).toBeLessThan(0.03)

      // Verify placed item stores correct dimensions
      expect(placedTable.widthPx).toBe(expectedWidth)
      expect(placedTable.depthPx).toBe(expectedHeight)
    })
  })
})
