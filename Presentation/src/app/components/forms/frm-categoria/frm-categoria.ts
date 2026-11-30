import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, minLength, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CategoriaModel } from '../../../shared/models/categoria-model';
import { CategoriaService } from '../../../shared/services/categoria-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-categoria',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormRoot, FormField],
  templateUrl: './frm-categoria.html',
  styleUrl: './frm-categoria.css'
})
export class FrmCategoria {
  private categoriaService = inject(CategoriaService);
  private dialogRef = inject(MatDialogRef<FrmCategoria>);
  data = inject<CategoriaModel | null>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');

  objCategoria = signal<CategoriaModel>({
    nombre: this.data?.nombre ?? ''
  });

  frmCategoria = form(this.objCategoria, (s) => {
    required(s.nombre, { message: 'El nombre es obligatorio' });
    minLength(s.nombre, 2, { message: 'Debe tener al menos 2 caracteres' });
    maxLength(s.nombre, 100, { message: 'Debe tener máximo 100 caracteres' });
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const datos = this.objCategoria();

        const peticion = this.data?.id
          ? this.categoriaService.actualizar(this.data.id, datos)
          : this.categoriaService.crear(datos);

        peticion.subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
