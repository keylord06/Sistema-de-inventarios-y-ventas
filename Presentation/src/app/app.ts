import { Component, inject, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from './shared/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  authService = inject(AuthService);
  private breakpointObserver = inject(BreakpointObserver);

  // En celular el menu se superpone y arranca cerrado; en escritorio queda
  // fijo al lado del contenido, como siempre.
  esMovil = signal(false);
  menuAbierto = signal(true);

  constructor() {
    this.breakpointObserver.observe(Breakpoints.Handset).subscribe((resultado) => {
      this.esMovil.set(resultado.matches);
      this.menuAbierto.set(!resultado.matches);
    });
  }

  alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}