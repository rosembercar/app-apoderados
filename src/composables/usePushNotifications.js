import { PushNotifications } from '@capacitor/push-notifications';
import { Capacitor } from '@capacitor/core';

export function usePushNotifications() {
  
  const inicializarPush = async () => {
    // 1. Evitar errores si abres la app en el navegador web
    if (!Capacitor.isNativePlatform()) {
      console.log('Las notificaciones push solo funcionan en dispositivos móviles.');
      return;
    }

    // 2. Verificar y solicitar permisos al apoderado
    let permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      console.warn('El apoderado rechazó los permisos de notificaciones.');
      return;
    }

    // 3. Registrar el dispositivo en Firebase
    await PushNotifications.register();

    // 4. Escuchar cuando Firebase nos entrega el Token único del celular
    PushNotifications.addListener('registration', (token) => {
      console.log('Token del dispositivo:', token.value);
      // AQUÍ: Envías token.value mediante Axios a tu API en .NET Core
      // para guardarlo asociado al ID del apoderado que inició sesión.
    });

    // 5. Escuchar errores de registro
    PushNotifications.addListener('registrationError', (error) => {
      console.error('Error al registrar push:', error);
    });

    // 6. Cuando llega una notificación con la app ABIERTA en pantalla
    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('Notificación recibida en primer plano:', notification);
      // Aquí puedes mostrar una alerta interna (ej. IonToast o IonAlert)
    });

    // 7. Cuando el apoderado TOCA la notificación en la barra del celular
    PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      console.log('El usuario tocó la notificación:', action.notification);
      // AQUÍ: Rediriges al apoderado a la pantalla de detalle del kárdex
    });
  };

  return {
    inicializarPush
  };
}
