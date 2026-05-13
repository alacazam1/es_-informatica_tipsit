import { Routes } from '@angular/router';
import { Home } from './operation/home/home';
import { Deposit } from './operation/deposit/deposit';
import { Withdraw } from './operation/withdraw/withdraw';
import { ExchangeFiat } from './operation/exchange-fiat/exchange-fiat';
import { ExchangeCrypto } from './operation/exchange-crypto/exchange-crypto';
import { History } from './operation/history/history';
import { Login } from './frontEnd/login/login';
import { NumeroConto } from './frontEnd/numero-conto/numero-conto';
import { onboardingGuard } from './guards/onboarding.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'login', component: Login },
  { path: 'setup', component: NumeroConto },
  { path: 'deposit', component: Deposit, canActivate: [onboardingGuard] },
  { path: 'withdraw', component: Withdraw, canActivate: [onboardingGuard] },
  { path: 'exchange-fiat', component: ExchangeFiat, canActivate: [onboardingGuard] },
  { path: 'exchange-crypto', component: ExchangeCrypto, canActivate: [onboardingGuard] },
  { path: 'history', component: History, canActivate: [onboardingGuard] },
  { path: 'balance', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' },
];
