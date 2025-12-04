import { useState } from 'react';
import Layout from './components/Layout';
import RealtimeView from './views/RealtimeView';
import DailyView from './views/DailyView';
import MonthlyView from './views/MonthlyView';
import AnnualView from './views/AnnualView';
import MapView from './views/MapView';
import { ViewType } from './types/fire';

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('realtime');

  const renderView = () => {
    switch (currentView) {
      case 'realtime':
        return <RealtimeView />;
      case 'daily':
        return <DailyView />;
      case 'monthly':
        return <MonthlyView />;
      case 'annual':
        return <AnnualView />;
      case 'map':
        return <MapView />;
      default:
        return <RealtimeView />;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </Layout>
  );
}

export default App;
