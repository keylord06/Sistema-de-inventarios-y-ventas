import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UsuarioModel } from '../models/usuario-model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/usuario`;

  // Negocio devuelve { data: [...] }, el componente solo necesita el arreglo.
  listar(): Observable<UsuarioModel[]> {
    return this.http
      .get<{ data: UsuarioModel[] }>(this.url)
      .pipe(map((respuesta) => respuesta.data));
  }

  crear(usuario: UsuarioModel): Observable<any> {
    return this.http.post(this.url, usuario);
  }

  actualizar(id: number, usuario: Partial<UsuarioModel>): Observable<any> {
    return this.http.put(`${this.url}/${id}`, usuario);
  }

  // El backend no borra en duro (ventas.usuario_id depende de este registro): desactiva al usuario.
  desactivar(id: number): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}
