import { singleCarParams } from './collection';
import { pearlWhite } from '../paint';
import { createRoot } from 'react-dom/client';
import { F40_INDEX } from '../cars';
import { useAppStore } from '../store';
import { startFromLink, useGarageStudio } from '../garageStudio/state';
import { openLinkedExhibit } from '../garageExhibits/select';
import { acceptVisit, backToSignal } from './visit';
import { trackGarageDownloads } from './standalone';
import { GaragePage } from './GaragePage';

acceptVisit();
const start = new URL(location.href);
const params = singleCarParams(start);
if (start.href !== location.href) history.replaceState(history.state, '', start);
trackGarageDownloads(() => {
  const app = useAppStore.getState();
  if (app.isCarLoading) app.retryCar();
});
if (!params.has('car')) useAppStore.getState().setCarIndex(F40_INDEX);
if (params.get('car') === '19' && !params.has('paint')) {
  useAppStore.setState({ activeBodyColor: pearlWhite.hex });
}
if (!params.has('light')) useAppStore.getState().setThemeName('blue');
startFromLink(params);
openLinkedExhibit();

// The independent page has no underlying portfolio to unmount the studio onto.
useGarageStudio.setState({
  close: () => {
    if (!useAppStore.getState().sceneUnavailable) backToSignal();
  },
});

createRoot(document.getElementById('root')!).render(<GaragePage />);
