import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestauranteDashboard } from './restaurante-dashboard';

describe('RestauranteDashboard', () => {
  let component: RestauranteDashboard;
  let fixture: ComponentFixture<RestauranteDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestauranteDashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(RestauranteDashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
