import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ProveedorModel } from '../../../shared/models/proveedor-model';
import { ProveedorService } from '../../../shared/services/proveedor-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-proveedor',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormRoot, FormField],
  templateUrl: './frm-proveedor.html',
  styleUrl: './frm-proveedor.css'
})
export class FrmProveedor {
  private proveedorService = inject(ProveedorService);
  private dialogRef = inject(MatDialogRef<FrmProveedor>);
  data = inject<ProveedorModel | null>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');

  objProveedor = signal<ProveedorModel>({
    nombre: this.data?.nombre ?? '',
    telefono: this.data?.telefono ?? '',
    email: this.data?.email ?? ''
  });

  frmProveedor = form(this.objProveedor, (s) => {
    required(s.nombre, { message: 'El nombre es obligatorio' });
    email(s.email!, { message: 'Formato de correo inválido' });
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const datos = this.objProveedor();

        const peticion = this.data?.id
          ? this.proveedorService.actualizar(this.data.id, datos)
          : this.proveedorService.crear(datos);

        peticion.subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
