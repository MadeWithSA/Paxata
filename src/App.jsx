import { I18nProvider } from './i18n/index.jsx';
import { ThemeProvider } from './theme.jsx';
import { BookingProvider } from './components/Booking.jsx';
import SiteLayout from './components/Layout.jsx';
import { ScrollTop, useRoute } from './router.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Plan from './pages/Plan.jsx';
import Rooms from './pages/Rooms.jsx';
import RoomDetail from './pages/RoomDetail.jsx';
import Events from './pages/Events.jsx';
import Spa from './pages/Spa.jsx';
import Gallery from './pages/Gallery.jsx';
import Contacts from './pages/Contacts.jsx';
import NotFound from './pages/NotFound.jsx';
import Admin from './admin/Admin.jsx';

const PAGES = { '': Home, about: About, plan: Plan, rooms: Rooms, events: Events, spa: Spa, gallery: Gallery, contacts: Contacts };

function Routes() {
  const { path, parts } = useRoute();
  if (parts[0] === 'admin') return <Admin sub={parts[1]} />;
  let page;
  if (parts[0] === 'rooms' && parts[1]) page = <RoomDetail id={parts[1]} />;
  else {
    const P = PAGES[parts[0] || ''];
    page = parts.length > 1 || !P ? <NotFound /> : <P />;
  }
  return <><ScrollTop on={path} /><SiteLayout>{page}</SiteLayout></>;
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <BookingProvider>
          <Routes />
        </BookingProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
