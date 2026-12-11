import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LearningNotes } from './learning-notes';

describe('LearningNotes', () => {
  let component: LearningNotes;
  let fixture: ComponentFixture<LearningNotes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningNotes],
    }).compileComponents();

    fixture = TestBed.createComponent(LearningNotes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
