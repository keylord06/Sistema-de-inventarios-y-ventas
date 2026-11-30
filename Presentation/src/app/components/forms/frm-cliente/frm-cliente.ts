import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ClienteModel } from '../../../shared/models/cliente-model';
import { ClienteService } from '../../../shared/services/cliente-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-cliente',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormRoot, FormField],
  templateUrl: './frm-cliente.html',
  styleUrl: './frm-cliente.css'
})
export class FrmCliente {
  private clienteService = inject(ClienteService);
  private dialogRef = inject(MatDialogRef<FrmCliente>);
  data = inject<ClienteModel | null>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');

  objCliente = signal<ClienteModel>({
    cedula: this.data?.cedula ?? '',
    nombre_completo: this.data?.nombre_completo ?? '',
    telefono: this.data?.telefono ?? '',
    email: this.data?.email ?? ''
  });

  frmCliente = form(this.objCliente, (s) => {
    required(s.cedula, { message: 'La cédula es obligatoria' });
    required(s.nombre_completo, { message: 'El nombre completo es obligatorio' });
    email(s.email!, { message: 'Formato de correo inválido' });
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const datos = this.objCliente();

        const peticion = this.data?.id
          ? this.clienteService.actualizar(this.data.id, datos)
          : this.clienteService.crear(datos);

        peticion.subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
