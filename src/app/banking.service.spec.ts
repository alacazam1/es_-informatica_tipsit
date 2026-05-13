import { TestBed } from '@angular/core/testing';
import { BankingService } from './banking.service';

describe('BankingService', () => {
  let service: BankingService;

  beforeEach(() => {
    localStorage.removeItem('bank123-bank-v1');
    localStorage.removeItem('tipsit-bank-v1');
    TestBed.configureTestingModule({});
    service = TestBed.inject(BankingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should deposit and update balance', () => {
    service.setAccount('Test User', 'IT60X0542811101000000123456');
    const before = service.balance();
    const r = service.deposit(100);
    expect(r.ok).toBe(true);
    expect(service.balance()).toBe(before + 100);
  });
});
