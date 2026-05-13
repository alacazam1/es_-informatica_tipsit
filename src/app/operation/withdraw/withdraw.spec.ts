import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { Withdraw } from './withdraw';

describe('Withdraw', () => {
  let component: Withdraw;
  let fixture: ComponentFixture<Withdraw>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Withdraw],
      providers: [provideRouter(routes)],
    })
    .compileComponents();

    fixture = TestBed.createComponent(Withdraw);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
