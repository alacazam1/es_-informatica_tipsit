import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';
import { BankTransaction } from '../../model/transaction.model';

@Component({
  selector: 'app-history',
  imports: [CommonModule, RouterLink],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
  protected readonly bank = inject(BankingService);

  protected label(tx: BankTransaction): string {
    switch (tx.type) {
      case 'deposit':
        return 'Deposito';
      case 'withdraw':
        return 'Prelievo';
      case 'exchange_fiat':
        return 'Cambio FIAT';
      case 'exchange_crypto':
        return 'Cambio crypto';
      default:
        return 'Operazione';
    }
  }

  protected sign(tx: BankTransaction): string {
    return tx.type === 'deposit' ? '+' : '−';
  }
}
