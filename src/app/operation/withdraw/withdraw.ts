import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-withdraw',
  imports: [FormsModule, RouterLink],
  templateUrl: './withdraw.html',
  styleUrl: './withdraw.css',
})
export class Withdraw {
  protected readonly bank = inject(BankingService);

  amount: number | null = null;
  note = '';
  message = signal<string | null>(null);
  error = signal(false);

  /** Importo che verrà scalato dal conto (per evidenziazione in rosso). */
  previewDeduction(): string | null {
    const a = this.amount;
    if (a == null || typeof a !== 'number' || Number.isNaN(a) || a <= 0) return null;
    return this.bank.formatMoney(a);
  }

  submit(): void {
    this.message.set(null);
    const res = this.bank.withdraw(this.amount ?? NaN, this.note.trim() || undefined);
    if (res.ok) {
      this.error.set(false);
      this.message.set('Prelievo effettuato.');
      this.amount = null;
      this.note = '';
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
