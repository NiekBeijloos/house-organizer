// Test setup file for Vitest
import { expect, afterEach } from 'vitest'
import { cleanup } from '@testing-library/preact'

// Extend expect with custom matchers if needed
// import * as matchers from '@testing-library/jest-dom/matchers'
// expect.extend(matchers)

// Cleanup after each test
afterEach(() => {
  cleanup()
})
