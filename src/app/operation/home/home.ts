import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  protected readonly bank = inject(BankingService);
  private readonly router = inject(Router);

  changeAccount(): void {
    this.bank.disconnect();
    void this.router.navigateByUrl('/account');
  }
}
