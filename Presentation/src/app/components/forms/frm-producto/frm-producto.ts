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
  selector: 'app-frm-producto',
  standalone: true,
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    FormRoot,
    FormField
  ],
  templateUrl: './frm-producto.html',
  styleUrl: './frm-producto.css'
})
export class FrmProducto {
  private productoService = inject(ProductoService);
  private dialogRef = inject(MatDialogRef<FrmProducto>);
  data = inject<ProductoModel | null>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');

  objProducto = signal<ProductoModel>({
    codigo: this.data?.codigo ?? '',
    nombre: this.data?.nombre ?? '',
    categoria_id: this.data?.categoria_id ?? 1,
    proveedor_id: this.data?.proveedor_id ?? null,
    precio: this.data?.precio ?? 0,
    stock: this.data?.stock ?? 0,
    stock_minimo: this.data?.stock_minimo ?? 5,
    activo: this.data?.activo ?? true
  });

  frmProducto = form(this.objProducto, (s) => {
    required(s.codigo, { message: 'El código es obligatorio' });
    required(s.nombre, { message: 'El nombre es obligatorio' });
    min(s.categoria_id, 1, { message: 'Debe ser un ID válido' });
    min(s.precio, 0.01, { message: 'El precio debe ser mayor a 0' });
    min(s.stock, 0, { message: 'El stock no puede ser negativo' });
    min(s.stock_minimo, 0, { message: 'El stock mínimo no puede ser negativo' });
  }, {
    submission: {
      action: async () => {
        this.errorMsg.set('');
        const datos = this.objProducto();

        const peticion = this.data?.id
          ? this.productoService.actualizar(this.data.id, datos)
          : this.productoService.crear(datos);

        peticion.subscribe({
          next: () => this.dialogRef.close(true),
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });
}
