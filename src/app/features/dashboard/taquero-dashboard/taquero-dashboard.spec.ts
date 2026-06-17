import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaqueroDashboard } from './taquero-dashboard';

describe('TaqueroDashboard', () => {
  let component: TaqueroDashboard;
  let fixture: ComponentFixture<TaqueroDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaqueroDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(TaqueroDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
