import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PantallaCliente } from './pantalla-cliente';

describe('PantallaCliente', () => {
  let component: PantallaCliente;
  let fixture: ComponentFixture<PantallaCliente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PantallaCliente],
    }).compileComponents();

    fixture = TestBed.createComponent(PantallaCliente);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
