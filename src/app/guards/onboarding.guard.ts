import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { BankingService } from '../banking.service';

export const onboardingGuard: CanActivateFn = () => {
  const bank = inject(BankingService);
  const router = inject(Router);
  if (!bank.isOnboarded()) {
    return router.createUrlTree(['/setup']);
  }
  return true;
};
