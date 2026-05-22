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

  accountIdInput = '';
  error = '';
  submitting = false;

  async submit(): Promise<void> {
    this.error = '';
    const id = Number.parseInt(this.accountIdInput.trim(), 10);
    if (!Number.isInteger(id) || id <= 0) {
      this.error = 'Inserisci un ID conto valido (es. 1, 2 o 3).';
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
}
