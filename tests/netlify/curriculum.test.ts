import { CURRICULUM_REFERENCE } from '../../netlify/functions/curriculum';

describe('CURRICULUM_REFERENCE', () => {
  it('contains the complete programme checkpoints', () => {
    expect(CURRICULUM_REFERENCE).toContain('1 неделя');
    expect(CURRICULUM_REFERENCE).toContain('6 неделя');
    expect(CURRICULUM_REFERENCE).toContain('19 неделя');
    expect(CURRICULUM_REFERENCE).toContain('43 неделя');
    expect(CURRICULUM_REFERENCE).toContain('работа над ошибками');
  });
});
