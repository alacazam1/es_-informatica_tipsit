import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-numero-conto',
  imports: [FormsModule, RouterLink],
  templateUrl: './numero-conto.html',
  styleUrl: './numero-conto.css',
})
export class NumeroConto implements OnInit {
  private readonly bank = inject(BankingService);
  private readonly router = inject(Router);

  holder = '';
  iban = '';
  error = '';

  ngOnInit(): void {
    this.holder = this.bank.accountHolder();
    this.iban = this.bank.accountIban().replace(/\s/g, '');
  }

  submit(): void {
    this.error = '';
    const h = this.holder.trim();
    const ib = this.iban.trim();
    if (!h) {
      this.error = 'Inserisci il nome.';
      return;
    }
    if (ib.replace(/\s/g, '').length < 15) {
      this.error = 'IBAN troppo corto (minimo 15 caratteri alfanumerici).';
      return;
    }
    this.bank.setAccount(h, ib);
    void this.router.navigateByUrl('/home');
  }
}
