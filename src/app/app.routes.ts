import { Routes } from '@angular/router';
import { Home } from './operation/home/home';
import { Deposit } from './operation/deposit/deposit';
import { Withdraw } from './operation/withdraw/withdraw';
import { Transfer } from './operation/transfer/transfer';

export const routes: Routes = [

    { path: 'home', component: Home },
    { path: 'deposit', component: Deposit },
    { path: 'withdraw', component: Withdraw },
    { path: 'transfer', component: Transfer },
    { path: 'history', component: History },
    { path: '**', redirectTo: '' } // Catch-all per rotte sconosciute
];
