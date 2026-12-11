import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LearningSessions } from './learning-sessions';

describe('LearningSessions', () => {
  let component: LearningSessions;
  let fixture: ComponentFixture<LearningSessions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningSessions],
    }).compileComponents();

    fixture = TestBed.createComponent(LearningSessions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
