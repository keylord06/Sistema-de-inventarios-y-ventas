import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ClienteModel } from '../../../shared/models/cliente-model';
import { ProductoModel } from '../../../shared/models/product-model';
import { DetalleVentaModel } from '../../../shared/models/venta-model';
import { ClienteService } from '../../../shared/services/cliente-service';
import { ProductoService } from '../../../shared/services/producto-service';
import { VentaService } from '../../../shared/services/venta-service';
import { mensajeDeError } from '../../../shared/helpers/error-message';

@Component({
  selector: 'app-frm-venta',
  standalone: true,
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './frm-venta.html',
  styleUrl: './frm-venta.css'
})
export class FrmVenta implements OnInit {
  private clienteService = inject(ClienteService);
  private productoService = inject(ProductoService);
  private ventaService = inject(VentaService);
  private dialogRef = inject(MatDialogRef<FrmVenta>);

  clientes = signal<ClienteModel[]>([]);
  productos = signal<ProductoModel[]>([]);
  detalles = signal<DetalleVentaModel[]>([]);

  clienteSeleccionado: number | null = null;
  busquedaCliente = signal<string>('');
  productoSeleccionadoId: number | null = null;
  cantidad = 1;

  // Filtra por nombre o por cedula (sin importar guiones ni ceros exactos).
  clientesFiltrados = computed(() => {
    const texto = this.busquedaCliente().trim().toLowerCase();
    if (!texto) return this.clientes();

    const soloDigitos = texto.replace(/\D/g, '');
    return this.clientes().filter((c) =>
      c.nombre_completo.toLowerCase().includes(texto) ||
      (soloDigitos !== '' && c.cedula.replace(/\D/g, '').includes(soloDigitos))
    );
  });

  totalVenta = computed(() =>
    this.detalles().reduce((acc, item) => acc + item.subtotal, 0)
  );

  errorMsg = signal<string>('');

  ngOnInit(): void {
    this.clienteService.listar().subscribe({ next: (c) => this.clientes.set(c) });
    this.productoService.listar().subscribe({ next: (p) => this.productos.set(p) });
  }

  seleccionarCliente(cliente: ClienteModel | null): void {
    if (cliente === null) {
      this.clienteSeleccionado = null;
      this.busquedaCliente.set('Cliente General');
    } else {
      this.clienteSeleccionado = cliente.id ?? null;
      this.busquedaCliente.set(`${cliente.nombre_completo} (${cliente.cedula})`);
    }
  }

  agregarLinea(): void {
    if (!this.productoSeleccionadoId || this.cantidad <= 0) return;
    const prod = this.productos().find((p) => p.id === this.productoSeleccionadoId);
    if (!prod || !prod.id) return;

    const nuevaLinea: DetalleVentaModel = {
      producto_id: prod.id,
      producto_nombre: prod.nombre,
      cantidad: this.cantidad,
      precio_unitario: Number(prod.precio),
      subtotal: Number(prod.precio) * this.cantidad
    };

    this.detalles.update((lista) => [...lista, nuevaLinea]);
    this.productoSeleccionadoId = null;
    this.cantidad = 1;
  }

  quitarLinea(index: number): void {
    this.detalles.update((lista) => lista.filter((_, i) => i !== index));
  }

  guardarVenta(): void {
    if (this.detalles().length === 0) return;
    this.errorMsg.set('');

    // El precio y el total los calcula Negocio con los precios reales de la
    // base de datos; el navegador solo manda qué producto y cuánta cantidad.
    const payload = {
      cliente_id: this.clienteSeleccionado,
      items: this.detalles().map((d) => ({
        producto_id: d.producto_id,
        cantidad: d.cantidad
      }))
    };

    this.ventaService.crear(payload).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => this.errorMsg.set(mensajeDeError(err))
    });
  }
}