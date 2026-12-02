import { TestBed } from '@angular/core/testing';
import { TokeStorage } from './toke-storage';

describe('TokeStorage', () => {
  let service: TokeStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokeStorage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
