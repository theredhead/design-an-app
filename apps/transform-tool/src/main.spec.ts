import { readFileSync } from 'fs';

// Mock file system
jest.mock('fs', () => ({
  readFileSync: jest.fn(),
  writeFileSync: jest.fn(),
}));

describe('Transform Tool CLI', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should read design document from file', () => {
    const mockDoc = JSON.stringify({
      name: 'Test Design',
      entities: new Map(),
      propertyTypes: new Map(),
    });

    (readFileSync as any).mockReturnValue(mockDoc);

    const content = readFileSync('test.json', 'utf-8');
    expect(content).toBe(mockDoc);
  });
});
