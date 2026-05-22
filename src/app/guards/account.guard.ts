import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { BankingService } from '../banking.service';

export const accountGuard: CanActivateFn = () => {
  const bank = inject(BankingService);
  const router = inject(Router);
  if (!bank.hasAccount()) {
    return router.createUrlTree(['/account']);
  }
  return true;
};
