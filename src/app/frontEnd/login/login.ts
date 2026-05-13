import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly bank = inject(BankingService);
  private readonly router = inject(Router);

  name = '';

  ngOnInit(): void {
    this.name = this.bank.accountHolder();
  }

  submit(): void {
    const trimmed = this.name.trim();
    if (!trimmed) return;
    this.bank.updateHolder(trimmed);
    void this.router.navigateByUrl(this.bank.isOnboarded() ? '/home' : '/setup');
  }
}
