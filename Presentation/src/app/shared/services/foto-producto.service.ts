import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class FotoProductoService {

  // Cada foto se guarda en el teléfono con una clave por código de producto
  private clave(codigo: string): string {
    return `foto_producto_${codigo}`;
  }

  // Abre la cámara (en el navegador abre un selector de archivo)
  async tomarFoto(): Promise<string | null> {
    const foto = await Camera.getPhoto({
      quality: 50,
      width: 400,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
      webUseInput: true
    });
    return foto.dataUrl ?? null;
  }

  async guardar(codigo: string, foto: string): Promise<void> {
    await Preferences.set({ key: this.clave(codigo), value: foto });
  }

  async obtener(codigo: string): Promise<string | null> {
    const { value } = await Preferences.get({ key: this.clave(codigo) });
    return value;
  }

  async eliminar(codigo: string): Promise<void> {
    await Preferences.remove({ key: this.clave(codigo) });
  }
}