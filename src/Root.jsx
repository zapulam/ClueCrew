import { Suspense, lazy } from 'react';

// A room link opens the phone view. Each view loads only when it is needed.
const room = new URLSearchParams(window.location.search).get('room');
const App = lazy(() => import('./App.jsx'));
const CodemasterPhone = lazy(() => import('./phone/CodemasterPhone.jsx'));

export default function Root() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-gray-900" />}>
      {room !== null ? <CodemasterPhone initialRoom={room} /> : <App />}
    </Suspense>
  );
}
