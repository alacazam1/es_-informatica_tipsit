import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';
import { BankTransaction } from '../../model/transaction.model';

@Component({
  selector: 'app-history',
  imports: [CommonModule, RouterLink],
  templateUrl: './history.html',
})
export class History {
  protected readonly bank = inject(BankingService);

  protected label(tx: BankTransaction): string {
    return tx.type === 'deposit' ? 'Deposito' : 'Prelievo';
  }

  protected sign(tx: BankTransaction): string {
    return tx.type === 'deposit' ? '+' : '−';
  }
}
