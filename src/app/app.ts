import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { HeroService } from './hero-service';
import { Navbar } from './frontEnd/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterLink, RouterOutlet, Navbar],
  templateUrl: 'app.html',
  styleUrl: 'app.css'
})
export class App {}
