import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService, FiatCode } from '../../banking.service';

@Component({
  selector: 'app-exchange-fiat',
  imports: [FormsModule, RouterLink],
  templateUrl: './exchange-fiat.html',
})
export class ExchangeFiat {
  protected readonly bank = inject(BankingService);

  target: FiatCode = 'USD';
  message = signal<string | null>(null);
  error = signal(false);

  async submit(): Promise<void> {
    this.message.set(null);
    const res = await this.bank.convertFiatBalance(this.target);
    if (res.ok) {
      this.error.set(false);
      this.message.set(res.message ?? 'Fatto.');
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
