import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.desarrollomovil.alertacampus',
  appName: 'Alerta Campus',
  webDir: 'dist',
  plugins: {
    // Encabezados oscuros: iconos claros en la barra de estado.
    SystemBars: {
      style: 'DARK',
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover'
    }
  }
};

export default config;
