import { Component, OnInit, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { ClienteModel } from '../../../shared/models/cliente-model';
import { VentaHistorialModel } from '../../../shared/models/venta-model';
import { VentaService } from '../../../shared/services/venta-service';

@Component({
  selector: 'app-historial-cliente',
  standalone: true,
  imports: [MatDialogModule, MatTableModule, MatButtonModule],
  templateUrl: './historial-cliente.html',
  styleUrl: './historial-cliente.css'
})
export class HistorialCliente implements OnInit {
  private ventaService = inject(VentaService);
  data = inject<ClienteModel>(MAT_DIALOG_DATA);

  ventas = signal<VentaHistorialModel[]>([]);
  columnas: string[] = ['id', 'fecha', 'total', 'estado', 'vendedor'];

  ngOnInit(): void {
    if (this.data.id) {
      this.ventaService.historialCliente(this.data.id).subscribe({ next: (d) => this.ventas.set(d) });
    }
  }
}
