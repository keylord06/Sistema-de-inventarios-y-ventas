import { Component, inject, OnInit, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { UsuarioModel } from '../../shared/models/usuario-model';
import { UsuarioService } from '../../shared/services/usuario-service';
import { FrmUsuario } from '../forms/frm-usuario/frm-usuario';
import { DialogoGeneral } from '../forms/dialogo-general/dialogo-general';
import { mensajeDeError } from '../../shared/helpers/error-message';

@Component({
  selector: 'app-usuario-component',
  standalone: true,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatCardModule, MatDialogModule],
  templateUrl: './usuario-component.html',
  styleUrl: './usuario-component.css'
})
export class UsuarioComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private dialog = inject(MatDialog);

  usuarios = signal<UsuarioModel[]>([]);
  columnas: string[] = ['username', 'rol_id', 'activo', 'acciones'];

  private readonly nombresRoles: Record<number, string> = { 1: 'Admin', 2: 'Vendedor', 3: 'Bodeguero' };

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.usuarioService.listar().subscribe({ next: (data) => this.usuarios.set(data) });
  }

  nombreRol(rolId: number): string {
    return this.nombresRoles[rolId] ?? 'Desconocido';
  }

  abrirFormulario(usuario?: UsuarioModel): void {
    const ref = this.dialog.open(FrmUsuario, { width: '430px', data: usuario || null });
    ref.afterClosed().subscribe((ok) => { if (ok) this.cargarUsuarios(); });
  }

  cambiarEstado(usuario: UsuarioModel): void {
    const activando = !usuario.activo;
    const accion = activando ? 'activar' : 'desactivar';
    const ref = this.dialog.open(DialogoGeneral, {
      width: '360px',
      data: { titulo: 'Cambiar estado', mensaje: `¿Desea ${accion} a "${usuario.username}"?` }
    });
    ref.afterClosed().subscribe((ok) => {
      if (!ok || !usuario.id) return;

      const peticion = activando
        ? this.usuarioService.actualizar(usuario.id, { activo: true })
        : this.usuarioService.desactivar(usuario.id);

      peticion.subscribe({
        next: () => this.cargarUsuarios(),
        error: (err: unknown) => alert(mensajeDeError(err))
      });
    });
  }
}
