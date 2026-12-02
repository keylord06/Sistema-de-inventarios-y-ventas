import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, min, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ProductoModel } from '../../../shared/models/product-model';
import { ProductoService } from '../../../shared/services/producto-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-entrada-stock',
  standalone: true,
  imports: [MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule, FormRoot, FormField],
  templateUrl: './frm-entrada-stock.html',
  styleUrl: './frm-entrada-stock.css'
})
export class FrmEntradaStock {
  private productoService = inject(ProductoService);
  private dialogRef = inject(MatDialogRef<FrmEntradaStock>);
  data = inject<ProductoModel>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');

  objEntrada = signal<{ cantidad: number }>({ cantidad: 1 });

  frmEntrada = form(this.objEntrada, (s) => {
    required(s.cantidad, { message: 'La cantidad es obligatoria' });
    min(s.cantidad, 1, { message: 'Debe ser mayor a 0' });
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const cantidad = this.objEntrada().cantidad;

        this.productoService.entrada(this.data.id!, cantidad).subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
