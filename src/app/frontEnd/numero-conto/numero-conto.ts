import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-numero-conto',
  imports: [FormsModule],
  templateUrl: './numero-conto.html',
})
export class NumeroConto {
  protected readonly bank = inject(BankingService);
  private readonly router = inject(Router);

  accountIdInput: string | number = '';
  error = '';
  submitting = false;

  async submit(): Promise<void> {
    this.error = '';
    const id = this.parseAccountId(this.accountIdInput);
    if (!Number.isInteger(id) || id <= 0) {
      this.error = 'Inserisci un numero conto valido (es. 1).';
      return;
    }

    this.submitting = true;
    const res = await this.bank.connectAccount(id);
    this.submitting = false;

    if (res.ok) {
      void this.router.navigateByUrl('/home');
    } else {
      this.error = res.error;
    }
  }

  private parseAccountId(value: string | number | null | undefined): number {
    if (typeof value === 'number') return value;
    if (value == null) return Number.NaN;
    return Number.parseInt(String(value).trim(), 10);
  }
}
