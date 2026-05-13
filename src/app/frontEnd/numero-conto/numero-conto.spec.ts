import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { NumeroConto } from './numero-conto';

describe('NumeroConto', () => {
  let component: NumeroConto;
  let fixture: ComponentFixture<NumeroConto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NumeroConto],
      providers: [provideRouter(routes)],
    })
    .compileComponents();

    fixture = TestBed.createComponent(NumeroConto);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
