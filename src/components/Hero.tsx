type HeroProps = {
  onOpenPlan: () => void;
};

export const Hero = ({ onOpenPlan }: HeroProps) => (
  <main className="hero">
    <section className="hero__content" aria-labelledby="hero-title">
      <div className="brand" aria-label="Trust Education">
        <span className="brand__mark">T</span>
        <span>Trust Education</span>
      </div>
      <h1 id="hero-title">Образование, которое помогает строить будущее</h1>
      <p>
        Trust Education - образовательный центр результата. Мы обучаем китайскому языку для
        учёбы, международной карьеры и новых возможностей в жизни.
      </p>
      <button type="button" className="button button--primary" onClick={onOpenPlan}>
        Составить план обучения
      </button>
    </section>
  </main>
);
