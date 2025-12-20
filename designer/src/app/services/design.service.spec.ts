import { TestBed } from '@angular/core/testing';
import { DesignService } from './design.service';

describe('DesignService', () => {
  let service: DesignService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DesignService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have initial document', (done) => {
    service.getDocument().subscribe((doc) => {
      expect(doc).toBeDefined();
      expect(doc.name).toBe('Platform Design');
      done();
    });
  });

  it('should create new document', () => {
    service.newDocument('Test Design', 'Test Description');
    const doc = service.getCurrentDocument();
    expect(doc.name).toBe('Test Design');
    expect(doc.description).toBe('Test Description');
  });

  it('should add entity', () => {
    service.newDocument('Test', 'Test');
    service.addEntity('TestEntity', { description: 'Test entity' });
    const entities = service.getEntityNames();
    expect(entities).toContain('TestEntity');
  });

  it('should delete entity', () => {
    service.newDocument('Test', 'Test');
    service.addEntity('TestEntity');
    service.deleteEntity('TestEntity');
    const entities = service.getEntityNames();
    expect(entities).not.toContain('TestEntity');
  });

  it('should export document as JSON', () => {
    service.newDocument('Test', 'Test');
    const json = service.exportDocument();
    expect(json).toContain('"name":"Test"');
  });

  it('should load document from JSON', () => {
    const json =
      '{"name":"Loaded","description":"Loaded doc","entities":{},"propertyTypes":{}}';
    service.loadDocument(json);
    const doc = service.getCurrentDocument();
    expect(doc.name).toBe('Loaded');
  });
});
