import { portfolioCommands } from './portfolioCommands';
import { openRearLouvers } from '../garageExhibits/select';
import { selectMechanical } from '../garageExhibits/mechanical';
import { useGarageStudio } from '../garageStudio/state';
import { usePhotoMode } from './photo/state';
import { useLineup } from '../lineup/state';
import { CARS, GARAGE_INDICES, type SectionId } from '../config';
import { shareCurrentScene } from '../sceneLink';
import { canStudyRender, useAppStore } from '../store';
import { resetShowroomCamera } from '../three/openingPlayback';
import { cameraViews, type CameraView } from '../three/cameraViews';
import { CAR_ZOOM_MAX, CAR_ZOOM_MIN, CAR_ZOOM_STEP } from '../three/carZoom';

import type { EngineeringId } from './creative/storyRoutes';

export type Command = {
  storyId?: EngineeringId;
  id: string;
  label: string;
  hint: string;
  keywords: string;
  run: () => void | Promise<void>;
  closeOnRun?: boolean;
  group?: 'Portfolio' | 'Projects' | 'Engineering work';
  image?: string;
  description?: string;
  destinations?: Command[];
};

export type CommandOptions = {
  onSection: (id: SectionId) => void;
  setNotice: (text: string) => void;
  sceneUnavailable?: boolean;
};

export function commandGroup(command: Command) {
  if (command.group) return command.group;
  return command.id.startsWith('sec-')
    ? 'Explore'
    : command.id.startsWith('car-')
      ? 'Cars'
      : 'Garage';
}

export function buildCommands({
  onSection,
  setNotice,
  sceneUnavailable = useAppStore.getState().sceneUnavailable,
}: CommandOptions): Command[] {
  const state = useAppStore.getState();
  const commands: Command[] = [
    ...portfolioCommands({ onSection, setNotice }),
    {
      id: 'garage-studio',
      label: 'Explore Studio',
      hint: 'garage',
      image: '/showroom/garage-entry/studio-phone.webp',
      description: 'Walk around a car in 3D',
      keywords: 'walkaround details blackout studio overhead lineup photo',
      run: () => useGarageStudio.getState().open(),
    },
    {
      id: 'rear-wing',
      label:
        state.carIndex === 0
          ? 'Inspect rear deck'
          : state.carIndex === 15
            ? 'Inspect rear wing'
            : 'Compare rear wings',
      hint: 'studio',
      keywords: 'wing rear aero spoiler deck louvers',
      run: () => {
        useGarageStudio.getState().open();
        if (state.carIndex === 0) openRearLouvers();
        else selectMechanical('wings', state.carIndex === 15 ? 1 : 2);
      },
    },
    {
      id: 'retry-scene',
      label: 'Retry 3D',
      hint: 'garage',
      keywords: 'retry restore showroom WebGL',
      run: () => {
        onSection('sec-intro');
        useAppStore.getState().retryScene();
      },
    },
    ...GARAGE_INDICES.map((index, position) => ({
      id: `car-${index}`,
      label: `Show ${CARS[index].name}`,
      hint: position < 9 ? String(position + 1) : 'select',
      keywords: `${CARS[index].name} ${CARS[index].code} vehicle garage`,
      run: () => {
        const state = useAppStore.getState();
        if (state.isCarLoading) return;
        onSection('sec-intro');
        if (state.carIndex !== index) state.setCarIndex(index);
      },
    })),
    {
      id: 'next-car',
      label: 'Next car',
      hint: '→',
      keywords: 'car vehicle switch',
      run: () => {
        const state = useAppStore.getState();
        if (!state.isCarLoading) state.cycleCar();
      },
    },
    {
      id: 'previous-car',
      label: 'Previous car',
      hint: '←',
      keywords: 'car vehicle switch',
      run: () => {
        const state = useAppStore.getState();
        if (!state.isCarLoading) state.prevCar();
      },
    },
    {
      id: 'lineup',
      label: 'Lineup',
      image: '/showroom/matched/390-red-bull-rb16b.webp',
      description: 'Compare the F40 and RB16B',
      hint: 'studio',
      keywords: 'compare scale Ferrari F40 Red Bull RB16B pair cars',
      run: () => useLineup.getState().open(),
    },
    {
      id: 'behind-the-render',
      label: 'Behind the render',
      hint: 'studio',
      keywords: 'clay matte finish materials lighting Ferrari F40',
      run: () => useAppStore.getState().setRenderFinish('studio'),
    },
    {
      id: 'photo-mode',
      label: 'Photo mode',
      hint: 'camera',
      keywords: 'photo capture screenshot postcard save image',
      run: () => usePhotoMode.getState().open(),
    },
    ...Object.entries(cameraViews(state)).map(([view, { label }]) => ({
      id: `view-${view}`,
      label,
      hint: 'camera',
      keywords: 'camera curated view angle shot',
      run: () => useAppStore.getState().setCameraView(view as CameraView),
    })),
    {
      id: 'repaint',
      label: 'Change paint color',
      hint: 'C',
      keywords: 'paint color body repaint',
      run: () => {
        const state = useAppStore.getState();
        if (!state.isCarLoading) state.cycleBodyColor();
      },
    },
    {
      id: 'theme',
      label: 'Cycle showroom lighting',
      hint: 'B',
      keywords: 'theme background studio dusk night after hours blue hour lighting',
      run: () => useAppStore.getState().toggleTheme(),
    },
    {
      id: 'surprise',
      label: 'Surprise me',
      hint: 'X',
      keywords: 'randomize surprise shuffle garage car paint lighting',
      run: () => {
        const state = useAppStore.getState();
        if (!state.isCarLoading) state.randomizeGarage();
      },
    },
    {
      id: 'pulse-lights',
      label: 'Pulse car lights',
      hint: 'car',
      keywords: 'lights glow pulse',
      run: () => useAppStore.getState().pulseCarLights(),
    },
    {
      id: 'reset-view',
      label: 'Reset camera view',
      hint: 'V',
      keywords: 'camera view orbit reset',
      run: resetShowroomCamera,
    },
    ...([-1, 1] as const).map((direction) => ({
      id: direction === 1 ? 'zoom-in' : 'zoom-out',
      label: direction === 1 ? 'Zoom in' : 'Zoom out',
      hint: 'camera',
      keywords: 'camera zoom magnify closer farther',
      run: () => {
        const state = useAppStore.getState();
        state.setCameraZoom(state.cameraZoom + direction * CAR_ZOOM_STEP);
      },
    })),
    {
      id: 'share-garage',
      label: 'Share this garage',
      hint: 'link',
      keywords: 'share copy car paint lighting garage',
      closeOnRun: false,
      run: async () => {
        const result = await shareCurrentScene();
        setNotice(
          result === 'shared'
            ? 'Garage shared'
            : result === 'copied'
              ? 'Garage link copied'
              : result === 'failed'
                ? 'Copy unavailable. Use the address bar link.'
                : '',
        );
      },
    },
  ];
  const groups =
    state.sectionIndex === 0 && !sceneUnavailable
      ? ['Garage', 'Portfolio', 'Projects', 'Engineering work', 'Explore', 'Cars']
      : ['Portfolio', 'Projects', 'Engineering work', 'Explore', 'Garage', 'Cars'];
  return commands
    .filter(({ id, group }) => {
      if (sceneUnavailable) return !!group || id.startsWith('sec-') || id === 'retry-scene';
      if (id === 'retry-scene') return false;
      if (id === 'rear-wing')
        return (
          [0, 15, 16].includes(state.carIndex) &&
          state.sectionIndex === 0 &&
          !state.isCarLoading &&
          !state.carLoadError
        );
      if (id === 'behind-the-render') return canStudyRender(state);
      if (id === 'lineup' || id === 'photo-mode' || id === 'garage-studio')
        return state.sectionIndex === 0 && !state.isCarLoading && !state.carLoadError;
      if (id.startsWith('view-'))
        return state.sectionIndex === 0 && !state.isCarLoading && !state.carLoadError;
      if (id.startsWith('zoom-'))
        return (
          state.sectionIndex === 0 &&
          !state.isCarLoading &&
          !state.carLoadError &&
          (id === 'zoom-in' ? state.cameraZoom < CAR_ZOOM_MAX : state.cameraZoom > CAR_ZOOM_MIN)
        );
      if (id === 'pulse-lights')
        return (
          !state.isCarLoading &&
          !state.carLoadError &&
          state.sectionIndex === 0 &&
          state.refs.lamps.length > 0
        );
      return id !== 'repaint' || !CARS[state.carIndex].fixedLivery;
    })
    .sort((a, b) => groups.indexOf(commandGroup(a)) - groups.indexOf(commandGroup(b)));
}

export function matchCommands(commands: Command[], query: string): Command[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return commands;
  const terms = needle.split(/\s+/);
  const matches = commands.flatMap((command) =>
    [command, ...(command.destinations ?? [])].filter((entry) => {
      const text = `${entry.label} ${entry.keywords}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    }),
  );
  const label = terms.join(' ');
  const best =
    matches.find((item) => item.label.toLowerCase() === label) ??
    matches.find((item) => item.label.toLowerCase().startsWith(label));
  if (!best) return matches;

  // Keep arrow navigation in the same order as the grouped listbox.
  const group = commandGroup(best);
  const rank = (item: Command) => (item === best ? 0 : commandGroup(item) === group ? 1 : 2);
  return matches.sort((a, b) => rank(a) - rank(b));
}

export function modifierKey(): '⌘' | 'Ctrl' {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform) ? '⌘' : 'Ctrl';
}
