import { Routes } from '@angular/router';
import { Home } from './operation/home/home';
import { Deposit } from './operation/deposit/deposit';
import { Withdraw } from './operation/withdraw/withdraw';
import { ExchangeFiat } from './operation/exchange-fiat/exchange-fiat';
import { ExchangeCrypto } from './operation/exchange-crypto/exchange-crypto';
import { History } from './operation/history/history';
import { NumeroConto } from './frontEnd/numero-conto/numero-conto';
import { accountGuard } from './guards/account.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'account', pathMatch: 'full' },
  { path: 'account', component: NumeroConto },
  { path: 'home', component: Home, canActivate: [accountGuard] },
  { path: 'deposit', component: Deposit, canActivate: [accountGuard] },
  { path: 'withdraw', component: Withdraw, canActivate: [accountGuard] },
  { path: 'exchange-fiat', component: ExchangeFiat, canActivate: [accountGuard] },
  { path: 'exchange-crypto', component: ExchangeCrypto, canActivate: [accountGuard] },
  { path: 'history', component: History, canActivate: [accountGuard] },
  { path: '**', redirectTo: 'account' },
];
