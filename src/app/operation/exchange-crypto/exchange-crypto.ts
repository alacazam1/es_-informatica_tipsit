import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService, CryptoCode } from '../../banking.service';

@Component({
  selector: 'app-exchange-crypto',
  imports: [FormsModule, RouterLink],
  templateUrl: './exchange-crypto.html',
  styleUrl: './exchange-crypto.css',
})
export class ExchangeCrypto {
  protected readonly bank = inject(BankingService);

  amount: number | null = null;
  target: CryptoCode = 'BTC';
  message = signal<string | null>(null);
  error = signal(false);

  submit(): void {
    this.message.set(null);
    const res = this.bank.exchangeCrypto(this.amount ?? NaN, this.target);
    if (res.ok) {
      this.error.set(false);
      this.message.set('Acquisto crypto registrato (simulazione).');
      this.amount = null;
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
