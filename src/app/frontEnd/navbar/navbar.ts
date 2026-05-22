import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { BankingService } from '../../banking.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  protected readonly bank = inject(BankingService);
  private readonly router = inject(Router);

  changeAccount(): void {
    this.bank.disconnect();
    void this.router.navigateByUrl('/account');
  }
}
