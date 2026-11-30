import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required, RootFieldContext, SchemaPath, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UsuarioModel } from '../../../shared/models/usuario-model';
import { UsuarioService } from '../../../shared/services/usuario-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

function rolValido(field: SchemaPath<number>) {
  return validate(field, (context: RootFieldContext<number>): { kind: string; message: string } | null => {
    const valor = Number(context.value());
    return [1, 2, 3].includes(valor) ? null : { kind: 'rol', message: 'El rol debe ser 1 (Admin), 2 (Vendedor) o 3 (Bodeguero)' };
  });
}

@Component({
  selector: 'app-frm-usuario',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, FormRoot, FormField],
  templateUrl: './frm-usuario.html',
  styleUrl: './frm-usuario.css'
})
export class FrmUsuario {
  private usuarioService = inject(UsuarioService);
  private dialogRef = inject(MatDialogRef<FrmUsuario>);
  data = inject<UsuarioModel | null>(MAT_DIALOG_DATA);

  readonly esEdicion = this.data !== null;
  errorMsg = signal<string>('');

  objUsuario = signal<UsuarioModel>({
    username: this.data?.username ?? '',
    password: '',
    rol_id: this.data?.rol_id ?? 2
  });

  frmUsuario = form(this.objUsuario, (s) => {
    required(s.username, { message: 'El usuario es obligatorio' });
    minLength(s.username, 3, { message: 'Debe tener al menos 3 caracteres' });
    maxLength(s.username, 50, { message: 'Debe tener máximo 50 caracteres' });

    required(s.rol_id, { message: 'El rol es obligatorio' });
    rolValido(s.rol_id);

    if (!this.esEdicion) {
      required(s.password!, { message: 'La contraseña es obligatoria' });
      minLength(s.password!, 8, { message: 'Debe tener al menos 8 caracteres' });
    }
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const datos = this.objUsuario();

        const peticion = this.esEdicion
          ? this.usuarioService.actualizar(this.data!.id!, {
              username: datos.username,
              rol_id: Number(datos.rol_id),
              ...(datos.password ? { password: datos.password } : {})
            })
          : this.usuarioService.crear({
              username: datos.username,
              password: datos.password,
              rol_id: Number(datos.rol_id)
            });

        peticion.subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
