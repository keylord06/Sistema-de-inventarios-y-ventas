import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, FormRoot, min, required } from '@angular/forms/signals';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ProductoModel } from '../../../shared/models/product-model';
import { ProductoService } from '../../../shared/services/producto-service';
import { FotoProductoService } from '../../../shared/services/foto-producto.service';
import { CategoriaService } from '../../../shared/services/categoria-service';
import { ProveedorService } from '../../../shared/services/proveedor-service';
import { CategoriaModel } from '../../../shared/models/categoria-model';
import { ProveedorModel } from '../../../shared/models/proveedor-model';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-producto',
  standalone: true,
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    FormRoot,
    FormField
  ],
  templateUrl: './frm-producto.html',
  styleUrl: './frm-producto.css'
})
export class FrmProducto implements OnInit {
  private productoService = inject(ProductoService);
  private fotoService = inject(FotoProductoService);
  private categoriaService = inject(CategoriaService);
  private proveedorService = inject(ProveedorService);
  private dialogRef = inject(MatDialogRef<FrmProducto>);
  data = inject<ProductoModel | null>(MAT_DIALOG_DATA);

  errorMsg = signal<string>('');
  foto = signal<string | null>(null);
  categorias = signal<CategoriaModel[]>([]);
  proveedores = signal<ProveedorModel[]>([]);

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
          next: async () => {
            await this.guardarFoto(datos.codigo);
            this.dialogRef.close(true);
          },
          error: (err: unknown) => this.errorMsg.set(mensajeDeError(err))
        });
      }
    }
  });

  constructor() {
    // Al editar, carga la foto que ya estaba guardada en el teléfono
    if (this.data?.codigo) {
      this.fotoService.obtener(this.data.codigo).then((f) => this.foto.set(f));
    }
  }

  ngOnInit(): void {
    this.categoriaService.listar().subscribe({ next: (d) => this.categorias.set(d) });
    this.proveedorService.listar().subscribe({ next: (d) => this.proveedores.set(d) });
  }

  async tomarFoto(): Promise<void> {
    try {
      const nueva = await this.fotoService.tomarFoto();
      if (nueva) this.foto.set(nueva);
    } catch {
      // El usuario cerró la cámara sin tomar foto
    }
  }

  quitarFoto(): void {
    this.foto.set(null);
  }

  private async guardarFoto(codigo: string): Promise<void> {
    // Si cambiaron el código del producto, se borra la foto con el código viejo
    const codigoAnterior = this.data?.codigo;
    if (codigoAnterior && codigoAnterior !== codigo) {
      await this.fotoService.eliminar(codigoAnterior);
    }

    const foto = this.foto();
    if (foto) {
      await this.fotoService.guardar(codigo, foto);
    } else {
      await this.fotoService.eliminar(codigo);
    }
  }
}