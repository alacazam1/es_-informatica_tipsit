import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { ExchangeFiat } from './exchange-fiat';

describe('ExchangeFiat', () => {
  let fixture: ComponentFixture<ExchangeFiat>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExchangeFiat],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(ExchangeFiat);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
