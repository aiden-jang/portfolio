import { ExhibitControls } from '../garageExhibits/Controls';
import { isMechanical } from '../garageExhibits/mechanical';
import { useGarageExhibit } from '../garageExhibits/state';
import { StudioViews } from '../garageStudio/StudioViews';
import { StudioTour } from '../garageStudio/StudioTourPanel';
import { useGarageStudio } from '../garageStudio/state';
import { useTour } from '../garageStudio/studioTour';
import './bay-context.css';

export function BayContext({ waiting }: { waiting: boolean }) {
  const chapter = useGarageStudio((s) => s.chapter);
  const exhibit = useGarageExhibit((s) => s.exhibit);
  const guided = useTour((s) => s.index !== null);
  return (
    <div className="bay-context">
      {guided ? (
        <StudioTour waiting={waiting} />
      ) : (
        <>
          {exhibit !== 'free' && <ExhibitControls waiting={waiting} />}
          {!isMechanical(exhibit) && (chapter === 'lineup' || chapter === 'detail') && (
            <StudioViews
              chapter={chapter}
              waiting={waiting}
              viewer={chapter === 'lineup' && exhibit === 'free'}
            />
          )}
        </>
      )}
    </div>
  );
}
