import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService, CryptoCode } from '../../banking.service';

@Component({
  selector: 'app-exchange-crypto',
  imports: [FormsModule, RouterLink],
  templateUrl: './exchange-crypto.html',
})
export class ExchangeCrypto {
  protected readonly bank = inject(BankingService);

  target: CryptoCode = 'BTC';
  message = signal<string | null>(null);
  error = signal(false);

  async submit(): Promise<void> {
    this.message.set(null);
    const res = await this.bank.convertCryptoBalance(this.target);
    if (res.ok) {
      this.error.set(false);
      this.message.set(res.message ?? 'Fatto.');
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
