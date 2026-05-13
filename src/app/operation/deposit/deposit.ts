import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-deposit',
  imports: [FormsModule, RouterLink],
  templateUrl: './deposit.html',
  styleUrl: './deposit.css',
})
export class Deposit {
  protected readonly bank = inject(BankingService);

  amount: number | null = null;
  note = '';
  message = signal<string | null>(null);
  error = signal(false);

  submit(): void {
    this.message.set(null);
    const a = this.amount;
    const res = this.bank.deposit(a ?? NaN, this.note.trim() || undefined);
    if (res.ok) {
      this.error.set(false);
      this.message.set('Deposito registrato con successo.');
      this.amount = null;
      this.note = '';
    } else {
      this.error.set(true);
      this.message.set(res.error);
    }
  }
}
