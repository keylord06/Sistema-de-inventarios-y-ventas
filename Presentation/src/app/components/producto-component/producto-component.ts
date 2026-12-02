import { Component, inject, OnInit, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProductoModel } from '../../shared/models/product-model';
import { ProductoService } from '../../shared/services/producto-service';
import { FotoProductoService } from '../../shared/services/foto-producto.service';
import { AuthService } from '../../shared/services/auth.service';
import { FrmProducto } from '../forms/frm-producto/frm-producto';
import { FrmEntradaStock } from '../forms/frm-entrada-stock/frm-entrada-stock';
import { DialogoGeneral } from '../forms/dialogo-general/dialogo-general';
import { mensajeDeError } from '../../shared/helpers/error-message';

@Component({
  selector: 'app-producto-component',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule
  ],
  templateUrl: './producto-component.html',
  styleUrl: './producto-component.css'
})
export class ProductoComponent implements OnInit {
  private productoService = inject(ProductoService);
  private fotoService = inject(FotoProductoService);
  private dialog = inject(MatDialog);
  authService = inject(AuthService);

  productos = signal<ProductoModel[]>([]);
  fotos = signal<Record<string, string>>({});
  columnas: string[] = ['foto', 'codigo', 'nombre', 'precio', 'stock', 'stock_minimo', 'activo', 'acciones'];

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.productoService.listar().subscribe({
      next: (data) => {
        this.productos.set(data);
        this.cargarFotos(data);
      }
    });
  }

  // Lee del teléfono la foto guardada de cada producto
  private async cargarFotos(productos: ProductoModel[]): Promise<void> {
    const fotos: Record<string, string> = {};
    for (const p of productos) {
      const foto = await this.fotoService.obtener(p.codigo);
      if (foto) fotos[p.codigo] = foto;
    }
    this.fotos.set(fotos);
  }

  abrirFormulario(producto?: ProductoModel): void {
    const ref = this.dialog.open(FrmProducto, {
      width: '450px',
      data: producto || null
    });

    ref.afterClosed().subscribe((guardado) => {
      if (guardado) this.cargarProductos();
    });
  }

  // Solo Admin y Bodeguero reciben mercaderia.
  puedeRegistrarEntrada(): boolean {
    const rol = this.authService.obtenerRol();
    return rol === 'Admin' || rol === 'Bodeguero';
  }

  registrarEntrada(producto: ProductoModel): void {
    const ref = this.dialog.open(FrmEntradaStock, {
      width: '400px',
      data: producto
    });

    ref.afterClosed().subscribe((guardado) => {
      if (guardado) this.cargarProductos();
    });
  }

  eliminarProducto(producto: ProductoModel): void {
    const ref = this.dialog.open(DialogoGeneral, {
      width: '360px',
      data: {
        titulo: 'Eliminar Producto',
        mensaje: `¿Seguro que deseas eliminar "${producto.nombre}"?`
      }
    });

    ref.afterClosed().subscribe((confirmado) => {
      if (confirmado && producto.id) {
        this.productoService.eliminar(producto.id).subscribe({
          next: () => {
            this.fotoService.eliminar(producto.codigo);
            this.cargarProductos();
          },
          error: (err) => alert(mensajeDeError(err))
        });
      }
    });
  }
}