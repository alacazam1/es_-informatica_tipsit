import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { History } from './history';

describe('History', () => {
  let fixture: ComponentFixture<History>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [History],
      providers: [provideRouter(routes)],
    }).compileComponents();

    fixture = TestBed.createComponent(History);
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
