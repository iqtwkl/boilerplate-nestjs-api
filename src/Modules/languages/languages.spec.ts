import { Test, TestingModule } from '@nestjs/testing';
import { Languages } from './languages.provider';

describe('Languages', () => {
  let provider: Languages;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Languages],
    }).compile();

    provider = module.get<Languages>(Languages);
  });

  it('should be defined', () => {
    expect(provider).toBeDefined();
  });
});
