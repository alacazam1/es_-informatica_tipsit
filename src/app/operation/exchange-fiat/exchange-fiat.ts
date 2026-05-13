import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService, FiatCode } from '../../banking.service';

@Component({
  selector: 'app-exchange-fiat',
  imports: [FormsModule, RouterLink],
  templateUrl: './exchange-fiat.html',
  styleUrl: './exchange-fiat.css',
})
export class ExchangeFiat {
  protected readonly bank = inject(BankingService);

  amount: number | null = null;
  target: FiatCode = 'USD';
  message = signal<string | null>(null);
  error = signal(false);

  submit(): void {
    this.message.set(null);
    const res = this.bank.exchangeFiat(this.amount ?? NaN, this.target);
    if (res.ok) {
      this.error.set(false);
      this.message.set('Cambio FIAT eseguito (simulazione).');
      this.amount = null;
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
