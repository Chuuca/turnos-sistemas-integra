import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaqueroDisplay } from './taquero-display';

describe('TaqueroDisplay', () => {
  let component: TaqueroDisplay;
  let fixture: ComponentFixture<TaqueroDisplay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaqueroDisplay],
    }).compileComponents();

    fixture = TestBed.createComponent(TaqueroDisplay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
