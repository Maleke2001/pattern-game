import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatternRecognitionComponent } from './pattern-recognition.component';

describe('PatternRecognitionComponent', () => {
  let component: PatternRecognitionComponent;
  let fixture: ComponentFixture<PatternRecognitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PatternRecognitionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PatternRecognitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
