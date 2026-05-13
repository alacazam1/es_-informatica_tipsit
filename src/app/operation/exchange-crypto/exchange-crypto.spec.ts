import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { ExchangeCrypto } from './exchange-crypto';

describe('ExchangeCrypto', () => {
  let fixture: ComponentFixture<ExchangeCrypto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExchangeCrypto],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(ExchangeCrypto);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
