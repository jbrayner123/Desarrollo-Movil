import type { ReactElement } from 'react';
import { IonApp, IonContent, IonPage, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { MapPinned } from 'lucide-react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import BottomNav from './components/BottomNav';
import Auth from './pages/Auth';
import MapPage from './pages/MapPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import NewReport from './pages/NewReport';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import './theme/global.scss';

setupIonicReact({ mode: 'ios' });

/** Pantalla breve mientras se recupera la sesion guardada. */
function Inicio() {
  return (
    <IonPage>
      <IonContent>
        <div className="splash">
          <span className="splash-logo">
            <MapPinned aria-hidden="true" />
          </span>
        </div>
      </IonContent>
    </IonPage>
  );
}

/** Rutas: sin sesion solo se puede ver la pantalla de acceso. */
function Rutas() {
  const { usuario, iniciando } = useApp();
  if (iniciando) return <Inicio />;
  const protegida = (el: ReactElement) => (usuario ? el : <Redirect to="/login" />);

  return (
    <IonReactRouter>
      <IonRouterOutlet>
        <Route exact path="/login" render={() => (usuario ? <Redirect to="/app/mapa" /> : <Auth />)} />
        <Route exact path="/app/mapa" render={() => protegida(<MapPage />)} />
        <Route exact path="/app/reportes" render={() => protegida(<ReportsPage />)} />
        <Route exact path="/app/perfil" render={() => protegida(<ProfilePage />)} />
        <Route exact path="/reportar" render={() => protegida(<NewReport />)} />
        <Route exact path="/">
          <Redirect to="/login" />
        </Route>
      </IonRouterOutlet>
      {usuario && <BottomNav />}
    </IonReactRouter>
  );
}

export default function App() {
  return (
    <IonApp>
      <AppProvider>
        <Rutas />
      </AppProvider>
    </IonApp>
  );
}
