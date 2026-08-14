import { useState } from 'react';
import { Hero } from './components/Hero';
import { PlanModal } from './components/PlanModal';

export const App = () => {
  const [isPlanOpen, setIsPlanOpen] = useState(false);

  return (
    <>
      <Hero onOpenPlan={() => setIsPlanOpen(true)} />
      <PlanModal isOpen={isPlanOpen} onClose={() => setIsPlanOpen(false)} />
    </>
  );
};
